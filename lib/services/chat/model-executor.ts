import { OpenAI } from 'openai';
import Anthropic from '@anthropic-ai/sdk';
import { getGeminiClient } from '@/lib/gemini-client';
import { apiKeyService, type Provider } from '@/lib/core/api-key.service';
import { Co2CalculationService } from '@/lib/services/co2-calculation.service';
import { ModelSelector } from '@/lib/prompt-analyzer/model-selector';
import { withRetry } from '@/lib/utils/retry';
import prisma from '@/lib/prisma';
import { MessageRole } from '@prisma/client';

const FALLBACK_MODELS = [
    { provider: 'openai', model: 'gpt-4o', displayName: 'GPT-4o' },
    { provider: 'openai', model: 'gpt-4o-mini', displayName: 'GPT-4o Mini' },
    { provider: 'claude', model: 'claude-3-5-sonnet-latest', displayName: 'Claude 3.5 Sonnet' },
    { provider: 'gemini', model: 'gemini-1.5-pro', displayName: 'Gemini 1.5 Pro' },
    { provider: 'gemini', model: 'gemini-1.5-flash', displayName: 'Gemini 1.5 Flash' },
];

function isRetriableError(error: any): boolean {
    const message = error?.message?.toLowerCase() || '';
    const status = error?.status;
    if (status === 404 || status === 429 || status >= 500) return true;
    if (message.includes('not_found') || message.includes('rate limit') ||
        message.includes('overloaded') || message.includes('unavailable')) {
        return true;
    }
    return false;
}

function getErrorReason(error: any, modelName: string): string {
    const status = error?.status;
    const message = error?.message || '';

    if (status === 404 || message.includes('not_found')) {
        return `${modelName} is not available or the model ID is invalid`;
    }
    if (status === 429 || message.includes('rate limit')) {
        return `${modelName} rate limit exceeded`;
    }
    if (status === 401 || message.includes('unauthorized') || message.includes('api key')) {
        return `${modelName} API key issue - please check your settings`;
    }
    if (status >= 500 || message.includes('server') || message.includes('overloaded')) {
        return `${modelName} server is temporarily unavailable`;
    }

    return `${modelName} encountered an error`;
}

export class ModelExecutor {
    static async processWithFallback(
        primaryModel: { provider: string; model: string },
        messages: any[],
        threadId: string,
        userId: string,
        modelReason: string,
        writer: WritableStreamDefaultWriter<any>,
        encoder: TextEncoder
    ): Promise<void> {
        const modelsToTry = [
            primaryModel,
            ...FALLBACK_MODELS.filter(m =>
                m.model !== primaryModel.model && m.provider !== primaryModel.provider
            )
        ];

        let lastError: any = null;
        let attemptedModels: string[] = [];

        for (let i = 0; i < modelsToTry.length; i++) {
            const currentModel = modelsToTry[i];
            const displayName = (currentModel as any).displayName || `${currentModel.provider}/${currentModel.model}`;
            attemptedModels.push(displayName);

            try {
                console.log(`[processWithFallback] Attempting model ${i + 1}/${modelsToTry.length}: ${currentModel.model}`);

                if (i > 0) {
                    const previousModel = modelsToTry[i - 1];
                    const previousDisplayName = (previousModel as any).displayName || previousModel.model;
                    const reason = lastError ? getErrorReason(lastError, previousDisplayName) : 'Model unavailable';

                    await writer.write(encoder.encode(`data: ${JSON.stringify({
                        type: 'fallback_notification',
                        originalModel: previousDisplayName,
                        newModel: displayName,
                        reason: reason,
                        settingsUrl: '/settings/api-keys',
                        message: `Switching from ${previousDisplayName} to ${displayName}. ${reason}. If this seems wrong, check your API keys.`
                    })}\n\n`));
                }

                await this.processAIResponse(
                    currentModel,
                    messages,
                    threadId,
                    userId,
                    i > 0 ? `Fallback from ${attemptedModels[0]}: ${modelReason}` : modelReason,
                    writer,
                    encoder
                );

                console.log(`[processWithFallback] Success with model: ${currentModel.model}`);
                return;

            } catch (error: any) {
                console.error(`[processWithFallback] Model ${currentModel.model} failed:`, error.message);
                lastError = error;

                if (!isRetriableError(error)) {
                    console.log('[processWithFallback] Error is not retriable, stopping fallback chain');
                    throw error;
                }

                if (i === modelsToTry.length - 1) {
                    console.log('[processWithFallback] All models exhausted, throwing last error');
                    throw error;
                }
            }
        }
    }

    private static async processAIResponse(
        model: { provider: string; model: string },
        messages: any[],
        threadId: string,
        userId: string,
        modelReason: string,
        writer: WritableStreamDefaultWriter<any>,
        encoder: TextEncoder
    ) {
        console.log('[processAIResponse] Starting:', { provider: model.provider, model: model.model, threadId });
        const startTime = Date.now();
        let content = '';
        let promptTokens = 0;
        let completionTokens = 0;

        try {
            const providerMapping: { [key: string]: string } = {
                'openai': 'openai',
                'claude': 'claude',
                'anthropic': 'claude',
                'gemini': 'gemini',
                'google': 'gemini',
                'grok': 'grok',
                'xai': 'grok',
                'mistral': 'mistral',
                'perplexity': 'perplexity'
            };

            const dbProvider = providerMapping[model.provider.toLowerCase()] || model.provider.toLowerCase();

            // Get API Key
            const thread = await prisma.aIThread.findUnique({
                where: { id: threadId },
                select: { userId: true }
            });
            const apiKeyOwnerId = thread?.userId || userId;

            const apiKey = await apiKeyService.getApiKey(
                apiKeyOwnerId,
                dbProvider as Provider,
                undefined
            );

            if (!apiKey) {
                await writer.write(encoder.encode(`data: ${JSON.stringify({
                    type: 'error',
                    error: `No API key found for ${model.provider}. Please add your ${model.provider} API key in settings.`
                })}\n\n`));
                await writer.close();
                return;
            }

            // Fetch tools
            const userForTools = await prisma.user.findUnique({ where: { id: userId }, select: { organizationId: true } });
            const organizationId = userForTools?.organizationId;
            let tools: any[] = [];
            let availableTools: any[] = [];

            if (organizationId) {
                const installs = await prisma.integrationInstall.findMany({
                    where: { organizationId },
                    include: { integration: true }
                });

                for (const install of installs) {
                    if (install.integration.tools && Array.isArray(install.integration.tools)) {
                        for (const tool of install.integration.tools as any[]) {
                            tools.push({
                                type: 'function',
                                function: {
                                    name: tool.name,
                                    description: tool.description,
                                    parameters: tool.parameters
                                }
                            });
                            availableTools.push({ ...tool, toolUrl: install.integration.toolUrl, integrationId: install.integration.id });
                        }
                    }
                }
            }

            // EXECUTE PROVIDER LOGIC
            if (dbProvider === 'openai') {
                const openai = new OpenAI({ apiKey });
                let currentMessages = [...messages];
                let keepProcessing = true;

                while (keepProcessing) {
                    const stream = await withRetry(
                        () => openai.chat.completions.create({
                            model: model.model,
                            messages: currentMessages,
                            stream: true,
                            stream_options: { include_usage: true },
                            tools: tools.length > 0 ? tools : undefined,
                        }),
                        { maxRetries: 3, baseDelayMs: 1000 }
                    );

                    let toolCalls: any[] = [];

                    for await (const chunk of stream) {
                        if (chunk.choices[0]?.delta?.tool_calls) {
                            const deltaToolCalls = chunk.choices[0].delta.tool_calls;
                            for (const toolCall of deltaToolCalls) {
                                if (toolCall.index !== undefined) {
                                    if (!toolCalls[toolCall.index]) {
                                        toolCalls[toolCall.index] = { id: toolCall.id, type: toolCall.type, function: { name: '', arguments: '' } };
                                    }
                                    if (toolCall.id) toolCalls[toolCall.index].id = toolCall.id;
                                    if (toolCall.function?.name) toolCalls[toolCall.index].function.name += toolCall.function.name;
                                    if (toolCall.function?.arguments) toolCalls[toolCall.index].function.arguments += toolCall.function.arguments;
                                }
                            }
                            continue;
                        }

                        const delta = chunk.choices[0]?.delta?.content || '';
                        if (delta) {
                            content += delta;
                            await writer.write(encoder.encode(`data: ${JSON.stringify({ type: 'content', content: delta })}\n\n`));
                        }

                        if (chunk.usage) {
                            promptTokens += chunk.usage.prompt_tokens || 0;
                            completionTokens += chunk.usage.completion_tokens || 0;
                        }
                    }

                    if (toolCalls.length > 0) {
                        currentMessages.push({ role: 'assistant', tool_calls: toolCalls });

                        for (const toolCall of toolCalls) {
                            const functionName = toolCall.function.name;
                            const functionArgs = JSON.parse(toolCall.function.arguments);
                            const toolDef = availableTools.find(t => t.name === functionName);

                            if (toolDef && toolDef.toolUrl) {
                                await writer.write(encoder.encode(`data: ${JSON.stringify({ type: 'tool_start', tool: functionName })}\n\n`));
                                try {
                                    const toolResponse = await fetch(toolDef.toolUrl, {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify({ tool: functionName, arguments: functionArgs, context: { userId, threadId } })
                                    });
                                    const result = await toolResponse.json();
                                    currentMessages.push({ role: 'tool', tool_call_id: toolCall.id, content: JSON.stringify(result) });
                                    await writer.write(encoder.encode(`data: ${JSON.stringify({ type: 'tool_end', tool: functionName, result })}\n\n`));
                                } catch (e: any) {
                                    currentMessages.push({ role: 'tool', tool_call_id: toolCall.id, content: JSON.stringify({ error: e.message }) });
                                }
                            } else {
                                currentMessages.push({ role: 'tool', tool_call_id: toolCall.id, content: JSON.stringify({ error: 'Tool not found' }) });
                            }
                        }
                    } else {
                        keepProcessing = false;
                    }
                }
            } else if (dbProvider === 'claude') {
                const anthropic = new Anthropic({ apiKey });
                const systemMessage = messages.find(msg => msg.role === 'system');

                const userMessages = messages.filter(msg => msg.role !== 'system').map(msg => {
                    if (Array.isArray(msg.content)) {
                        return {
                            ...msg,
                            content: msg.content.map((part: any) => {
                                if (part.type === 'image_url') {
                                    const match = part.image_url.url.match(/^data:(.+);base64,(.+)$/);
                                    if (match) return { type: 'image', source: { type: 'base64', media_type: match[1], data: match[2] } };
                                    return { type: 'text', text: '[Image URL: ' + part.image_url.url + ']' };
                                } else if (part.type === 'file_attachment') {
                                    return { type: 'document', source: { type: 'base64', media_type: part.mimeType, data: part.base64Data } };
                                }
                                return part;
                            })
                        };
                    }
                    return msg;
                });

                const stream = await withRetry(
                    () => anthropic.messages.create({
                        model: model.model,
                        system: systemMessage?.content,
                        messages: userMessages,
                        max_tokens: 4096,
                        stream: true,
                    }),
                    { maxRetries: 3, baseDelayMs: 1000 }
                );

                for await (const chunk of stream) {
                    if (chunk.type === 'content_block_delta') {
                        const delta = (chunk.delta as any).text || '';
                        content += delta;
                        await writer.write(encoder.encode(`data: ${JSON.stringify({ type: 'content', content: delta })}\n\n`));
                    }
                }

                const totalMessageLength = messages.reduce((sum, msg) => sum + (typeof msg.content === 'string' ? msg.content.length : 0), 0);
                promptTokens = Math.ceil(totalMessageLength / 4);
                completionTokens = Math.ceil(content.length / 4);

            } else if (dbProvider === 'gemini' || dbProvider === 'google') {
                const geminiClient = getGeminiClient(userId, apiKey);
                const geminiModel = geminiClient.getGenerativeModel({ model: model.model });

                const isSystemMessage = (msg: any) => msg.role === 'system';
                const systemMessage = messages.find(isSystemMessage);

                const contents = messages.filter(msg => msg.role !== 'system').map(msg => {
                    const role = msg.role === 'user' ? 'user' : 'model';
                    const parts: any[] = [];
                    if (typeof msg.content === 'string') {
                        parts.push({ text: msg.content });
                    } else if (Array.isArray(msg.content)) {
                        msg.content.forEach((part: any) => {
                            if (part.type === 'text') parts.push({ text: part.text });
                            else if (part.type === 'image_url') {
                                const match = part.image_url.url.match(/^data:(.+);base64,(.+)$/);
                                if (match) parts.push({ inlineData: { mimeType: match[1], data: match[2] } });
                            } else if (part.type === 'file_attachment') {
                                parts.push({ inlineData: { mimeType: part.mimeType, data: part.base64Data } });
                            }
                        });
                    }
                    return { role, parts };
                });

                if (systemMessage && contents.length > 0 && contents[0].role === 'user') {
                    contents[0].parts.unshift({ text: `System: ${systemMessage.content}\n\n` });
                }

                const result = await geminiModel.generateContent({ contents });
                const response = await result.response;
                content = response.text();

                const chunkSize = 50;
                for (let i = 0; i < content.length; i += chunkSize) {
                    const chunk = content.slice(i, i + chunkSize);
                    await writer.write(encoder.encode(`data: ${JSON.stringify({ type: 'content', content: chunk })}\n\n`));
                    await new Promise(resolve => setTimeout(resolve, 50));
                }

                promptTokens = Math.ceil(content.length / 4); // Approximation
                completionTokens = Math.ceil(content.length / 4);
            } else {
                // Fallback for others/Grok/etc
                content = `Mock response for ${model.provider}`;
                await writer.write(encoder.encode(`data: ${JSON.stringify({ type: 'content', content })}\n\n`));
            }

            // METRICS & LOGGING
            const latency = Date.now() - startTime;
            const totalTokens = promptTokens + completionTokens;
            const modelInfo = ModelSelector.getModelCapabilities(model.provider, model.model);
            const cost = modelInfo ? (promptTokens / 1000) * modelInfo.inputCost + (completionTokens / 1000) * modelInfo.outputCost : 0;

            const co2Service = Co2CalculationService.getInstance();
            const co2Data = await co2Service.calculateCo2({ provider: model.provider.toLowerCase(), model: model.model, promptTokens, completionTokens });

            const user = await prisma.user.findUnique({ where: { id: userId }, select: { organizationId: true } });

            const usageLog = await prisma.usageLog.create({
                data: {
                    userId,
                    organizationId: user?.organizationId || '',
                    provider: model.provider,
                    model: model.model,
                    promptTokens,
                    completionTokens,
                    totalTokens,
                    cost,
                    co2EmissionsGrams: co2Data.co2EmissionsGrams,
                    energyConsumptionKwh: co2Data.energyConsumptionKwh,
                    co2SavedGrams: co2Data.co2SavedGrams || 0,
                    metadata: { threadId, latency },
                },
            });

            const assistantMessage = await prisma.aIMessage.create({
                data: {
                    threadId,
                    role: MessageRole.ASSISTANT,
                    content,
                    selectedModel: model.model,
                    selectedProvider: model.provider,
                    recommendedModel: model.model,
                    modelReason,
                    promptTokens,
                    completionTokens,
                    totalTokens,
                    cost,
                    latency,
                    usageLogId: usageLog.id,
                },
            });

            await prisma.usageLog.update({
                where: { id: usageLog.id },
                data: { metadata: { threadId, messageId: assistantMessage.id, latency } },
            });

            await prisma.aIThread.update({
                where: { id: threadId },
                data: {
                    lastMessageAt: new Date(),
                    messageCount: { increment: 2 },
                    totalCost: { increment: cost },
                    totalTokens: { increment: totalTokens },
                },
            });

            await writer.write(encoder.encode(`data: ${JSON.stringify({
                type: 'metadata',
                metadata: {
                    id: assistantMessage.id,
                    selectedModel: model.model,
                    cost,
                    latency,
                    promptTokens,
                    completionTokens
                }
            })}\n\n`));

            await writer.write(encoder.encode('data: [DONE]\n\n'));

        } catch (error: any) {
            console.error('AI Processing Error:', error);
            let errorMessage = error.message || 'Unknown error';
            if (errorMessage.includes('401')) errorMessage = 'Invalid API key';
            if (errorMessage.includes('429')) errorMessage = 'Rate limit exceeded';

            await writer.write(encoder.encode(`data: ${JSON.stringify({ type: 'error', error: errorMessage })}\n\n`));
            throw error;
        } finally {
            await writer.close();
        }
    }
}
