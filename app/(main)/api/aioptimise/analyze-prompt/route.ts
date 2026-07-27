import { NextRequest, NextResponse } from 'next/server'
import { OpenAI } from 'openai'

export async function POST(req: NextRequest) {
    try {
        const apiKey = process.env.OPENAI_API_KEY
        if (!apiKey) {
            console.error('OPENAI_API_KEY is not set')
            return NextResponse.json(
                { error: 'OpenAI API key not configured' },
                { status: 500 }
            )
        }

        const openai = new OpenAI({
            apiKey: apiKey,
        })

        const { prompt } = await req.json()

        if (!prompt || typeof prompt !== 'string') {
            return NextResponse.json(
                { error: 'Invalid prompt provided' },
                { status: 400 }
            )
        }

        if (prompt.length < 5) {
            return NextResponse.json(
                { error: 'Prompt too short for analysis' },
                { status: 400 }
            )
        }

        const completion = await openai.chat.completions.create({
            model: 'gpt-4o-mini',
            messages: [
                {
                    role: 'system',
                    content: `You are an expert AI prompt engineer and analyzer. Analyze the user's prompt and return a JSON object with the following structure:
          {
            "complexity": "simple" | "moderate" | "complex" | "expert",
            "type": "question" | "code" | "creative" | "analysis" | "task",
            "estimatedTokens": number (approximate token count of the prompt),
            "suggestedModel": string (e.g., "gpt-4o", "gpt-4o-mini", "claude-3-opus", "claude-3-sonnet"),
            "confidence": number (0-100),
            "features": string[] (e.g., "Code Generation", "Data Analysis", "Creative Writing", "Long Context"),
            "warnings": string[] (potential issues like length, ambiguity, safety),
            "optimizations": string[] (tips to improve the prompt)
          }
          
          Guidelines:
          - "simple": Short, direct questions or tasks.
          - "moderate": Multi-step tasks, simple coding, or creative writing.
          - "complex": Complex coding, deep analysis, large context.
          - "expert": Highly specialized, architectural, or very long/complex prompts.
          
          - "suggestedModel": Recommend "gpt-4o-mini" for simple/moderate tasks for speed/cost. Recommend "gpt-4o" or "claude-3-opus" for complex/expert tasks requiring high reasoning.
          `
                },
                {
                    role: 'user',
                    content: prompt
                }
            ],
            response_format: { type: "json_object" },
            temperature: 0.2,
            max_tokens: 500,
        })

        const analysis = JSON.parse(completion.choices[0].message.content || '{}')

        return NextResponse.json(analysis)
    } catch (error) {
        console.error('Error analyzing prompt:', error)
        return NextResponse.json(
            { error: 'Failed to analyze prompt' },
            { status: 500 }
        )
    }
}
