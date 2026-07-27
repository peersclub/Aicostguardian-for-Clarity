import prisma from '@/lib/prisma';
import { PromptAnalyzer } from '@/lib/prompt-analyzer/analyzer';
import { ModelSelector } from '@/lib/prompt-analyzer/model-selector';
import { OptimizationMode, MessageRole } from '@prisma/client';
import { RequestValidator } from './request-validator';
import { ContextBuilder } from './context-builder';
import { ModelExecutor } from './model-executor';

export class ChatService {
    static async handleChatRequest(
        userId: string,
        body: any,
        writer: WritableStreamDefaultWriter<any>,
        encoder: TextEncoder
    ) {
        const {
            threadId,
            message,
            mode = OptimizationMode.BALANCED,
            modelOverride,
            files,
            attachmentIds,
            projectContext
        } = body;

        // 1. Thread Management
        let currentThreadId = threadId;
        let wasNewThread = false;
        let newThreadInfo = null;

        if (!currentThreadId) {
            const newThread = await prisma.aIThread.create({
                data: {
                    userId,
                    title: message.slice(0, 50) + (message.length > 50 ? '...' : ''),
                    lastMessageAt: new Date(),
                },
            });
            currentThreadId = newThread.id;
            wasNewThread = true;
            newThreadInfo = { id: newThread.id, title: newThread.title };
        }

        // 2. Validate Access
        const threadData = await RequestValidator.validateThreadAccess(currentThreadId, userId);

        // 3. Save User Message
        const userMessage = await prisma.aIMessage.create({
            data: {
                threadId: currentThreadId,
                userId,
                role: MessageRole.USER,
                content: message,
                selectedModel: 'N/A',
                selectedProvider: 'N/A',
                modelReason: threadData.aiAbsorberMode ? 'Absorber mode enabled' : 'Processing...',
                isAbsorbedMessage: threadData.aiAbsorberMode,
            },
        });

        await prisma.aIThread.update({
            where: { id: currentThreadId },
            data: {
                lastMessageAt: new Date(),
                ...(threadData.aiAbsorberMode ? { messageCount: { increment: 1 } } : {})
            },
        });

        if (threadData.aiAbsorberMode) {
            return { absorberMode: true };
        }

        // 4. Link Attachments
        if (attachmentIds?.length > 0) {
            await prisma.aIAttachment.updateMany({
                where: { id: { in: attachmentIds }, threadId: currentThreadId, messageId: null },
                data: { messageId: userMessage.id }
            });
        }

        // 5. Model Selection
        const preferences = await prisma.promptPreference.findUnique({ where: { userId } });
        const userWithOrg = await prisma.user.findUnique({ where: { id: userId }, include: { organization: true } });
        const optimizationConfig = userWithOrg?.organizationId
            ? await prisma.optimizationConfig.findUnique({ where: { organizationId: userWithOrg.organizationId } })
            : null;

        const analysis = PromptAnalyzer.analyze(message, files);

        // Send analysis
        await writer.write(encoder.encode(`data: ${JSON.stringify({
            type: 'analysis',
            analysis: {
                complexity: analysis.complexity,
                contentType: analysis.contentType,
                estimatedTokens: analysis.estimatedTokens,
            }
        })}\n\n`));

        if (wasNewThread && newThreadInfo) {
            await writer.write(encoder.encode(`data: ${JSON.stringify({
                type: 'thread_created',
                threadId: newThreadInfo.id,
                title: newThreadInfo.title,
            })}\n\n`));
        }

        let selectedModel;
        let modelReason;

        if (modelOverride) {
            selectedModel = modelOverride;
            modelReason = 'Manual override by user';
        } else {
            const selectionPreferences = {
                mode: preferences?.mode || mode,
                qualityWeight: optimizationConfig?.qualityWeight ?? preferences?.qualityWeight ?? 0.4,
                costWeight: optimizationConfig?.costWeight ?? preferences?.costWeight ?? 0.3,
                speedWeight: optimizationConfig?.speedWeight ?? preferences?.speedWeight ?? 0.2,
                capabilityWeight: optimizationConfig?.capabilityWeight ?? preferences?.capabilityWeight ?? 0.1,
                maxCostPerMessage: preferences?.maxCostPerMessage || undefined,
                preferredProviders: optimizationConfig?.preferredProviders?.length
                    ? optimizationConfig.preferredProviders
                    : (preferences?.preferredProviders || undefined),
                blacklistedModels: [
                    ...(preferences?.blacklistedModels || []),
                    ...(optimizationConfig?.blacklistedModels || [])
                ].filter((v, i, a) => a.indexOf(v) === i) || undefined,
                smartRoutingEnabled: optimizationConfig?.smartRoutingEnabled ?? false,
                complexityThreshold: optimizationConfig?.complexityThreshold ?? 50,
                preferredCostProvider: optimizationConfig?.preferredCostProvider,
                preferredQualityProvider: optimizationConfig?.preferredQualityProvider,
            };

            const selection = ModelSelector.selectModel(message, files, selectionPreferences);
            if (selection && selection.recommended) {
                selectedModel = { provider: selection.recommended.provider, model: selection.recommended.model };
                modelReason = selection.reasoning;
            } else {
                selectedModel = { provider: 'openai', model: 'gpt-4o-mini' };
                modelReason = 'Default fallback';
            }
        }

        // Update User Message with Selection
        await prisma.aIMessage.update({
            where: { id: userMessage.id },
            data: {
                selectedModel: selectedModel.model,
                selectedProvider: selectedModel.provider,
                modelReason,
                wasOverridden: !!modelOverride,
                recommendedModel: modelOverride ? null : selectedModel.model,
            },
        });

        // 6. Build History & Execute
        const previousMessages = await prisma.aIMessage.findMany({
            where: {
                threadId: currentThreadId,
                id: { not: userMessage.id },
                role: { not: 'SYSTEM' },
            },
            orderBy: { createdAt: 'desc' },
            take: 20,
        });

        const history = previousMessages.reverse().map(m => ({
            role: m.role.toLowerCase(),
            content: m.content
        }));

        const messages = await ContextBuilder.buildMessages(
            message,
            projectContext,
            attachmentIds,
            currentThreadId,
            history,
            selectedModel.provider
        );

        // 7. Execute in background
        (async () => {
            try {
                await ModelExecutor.processWithFallback(
                    selectedModel,
                    messages,
                    currentThreadId,
                    userId,
                    modelReason,
                    writer,
                    encoder
                );
            } catch (error: any) {
                console.error('Background processing error:', error);
                await writer.write(encoder.encode(`data: ${JSON.stringify({
                    type: 'error',
                    error: error.message
                })}\n\n`));
                await writer.close();
            }
        })();
    }
}
