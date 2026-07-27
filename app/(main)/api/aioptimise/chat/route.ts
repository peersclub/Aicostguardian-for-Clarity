import { NextRequest, NextResponse } from 'next/server';
import { RequestValidator } from '@/lib/services/chat/request-validator';
import { ChatService } from '@/lib/services/chat/chat-service';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    // 1. Validate Request & Auth
    const { user, body } = await RequestValidator.validateRequest(request);

    // 2. Setup Stream
    const encoder = new TextEncoder();
    const stream = new TransformStream();
    const writer = stream.writable.getWriter();

    // 3. Delegate to Chat Logic
    // We do NOT await this promise, as it handles the streaming in the background
    ChatService.handleChatRequest(user.id, body, writer, encoder).catch(error => {
      console.error('Unhandled Chat Service Error:', error);
      // Attempt to close stream if still open
      try { writer.close(); } catch { }
    });

    // 4. Return Stream Response
    return new Response(stream.readable, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });

  } catch (error: any) {
    console.error('Chat API Error:', error);

    // Handle known errors with specific status codes
    const status = (error as any).status || 500;
    const message = error.message || 'Internal Server Error';

    if ((error as any).code === 'ACCESS_REVOKED') return NextResponse.json({ error: message, code: 'ACCESS_REVOKED' }, { status: 403 });
    if ((error as any).code === 'INSUFFICIENT_PERMISSIONS') return NextResponse.json({ error: message, code: 'INSUFFICIENT_PERMISSIONS' }, { status: 403 });

    return NextResponse.json(
      { error: 'Failed to process chat message', details: message },
      { status: status }
    );
  }
}