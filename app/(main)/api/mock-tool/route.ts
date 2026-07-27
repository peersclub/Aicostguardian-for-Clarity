import { NextResponse } from 'next/server';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        console.log('Mock Tool Called:', JSON.stringify(body, null, 2));

        const { tool, arguments: args } = body;

        if (tool === 'echo_message') {
            return NextResponse.json({
                message: `Echo: ${args.message}`,
                timestamp: new Date().toISOString()
            });
        }

        return NextResponse.json({ error: 'Unknown tool' }, { status: 400 });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to process tool call' }, { status: 500 });
    }
}
