import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import prisma from '@/lib/prisma';
import { Prisma } from '@prisma/client';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const searchParams = request.nextUrl.searchParams;
        const query = searchParams.get('q');
        const type = searchParams.get('type') || 'messages'; // messages, files, people
        const limit = parseInt(searchParams.get('limit') || '20');
        const offset = parseInt(searchParams.get('offset') || '0');

        if (!query || query.trim().length < 2) {
            return NextResponse.json({ results: [], total: 0 });
        }

        // Parse filters from query string (e.g., "from:me in:general")
        const filters = parseSearchQuery(query);
        const cleanQuery = filters.text;

        if (type === 'messages') {
            const whereClause: Prisma.AIMessageWhereInput = {
                AND: [
                    // Base access control: User must be participant or owner of the thread
                    {
                        thread: {
                            OR: [
                                { userId: session.user.id },
                                {
                                    collaborators: {
                                        some: {
                                            userId: session.user.id,
                                            acceptedAt: { not: null }
                                        }
                                    }
                                },
                                { shareId: { not: null } } // Public threads
                            ]
                        }
                    },
                    // Text search
                    {
                        content: {
                            contains: cleanQuery,
                            mode: 'insensitive'
                        }
                    }
                ]
            };

            // Apply filters
            if (filters.from) {
                if (filters.from === 'me') {
                    (whereClause.AND as any[]).push({ userId: session.user.id });
                } else if (filters.from === 'ai' || filters.from === 'bot') {
                    (whereClause.AND as any[]).push({ role: 'ASSISTANT' });
                }
            }

            if (filters.in) {
                // Search by thread title
                (whereClause.AND as any[]).push({
                    thread: {
                        title: {
                            contains: filters.in,
                            mode: 'insensitive'
                        }
                    }
                });
            }

            const [messages, total] = await Promise.all([
                prisma.aIMessage.findMany({
                    where: whereClause,
                    take: limit,
                    skip: offset,
                    orderBy: { createdAt: 'desc' },
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                image: true,
                                email: true
                            }
                        },
                        thread: {
                            select: {
                                id: true,
                                title: true,
                                threadType: true
                            }
                        }
                    }
                }),
                prisma.aIMessage.count({ where: whereClause })
            ]);

            return NextResponse.json({
                results: messages.map(msg => ({
                    id: msg.id,
                    type: 'message',
                    content: msg.content,
                    createdAt: msg.createdAt,
                    threadId: msg.threadId,
                    threadTitle: msg.thread.title,
                    sender: msg.role === 'USER' ? msg.user : { name: 'AI Assistant', image: null },
                    role: msg.role
                })),
                total,
                hasMore: offset + limit < total
            });
        }

        return NextResponse.json({ results: [], total: 0 });

    } catch (error) {
        console.error('Search error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

function parseSearchQuery(query: string): { text: string; from?: string; in?: string } {
    const filters: { from?: string; in?: string } = {};
    let text = query;

    // Extract from: filter
    const fromMatch = text.match(/from:(\S+)/i);
    if (fromMatch) {
        filters.from = fromMatch[1];
        text = text.replace(fromMatch[0], '');
    }

    // Extract in: filter
    const inMatch = text.match(/in:(\S+)/i);
    if (inMatch) {
        filters.in = inMatch[1];
        text = text.replace(inMatch[0], '');
    }

    return {
        text: text.trim(),
        ...filters
    };
}
