import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import prisma from '@/lib/prisma';
import { userService } from '@/lib/core/user.service';

export interface ValidatedRequest {
    user: any;
    body: any;
}

export class RequestValidator {
    /**
     * Validates the request authentication and user permissions
     */
    static async validateRequest(request: NextRequest): Promise<ValidatedRequest> {
        // Check for Bearer token first
        const authHeader = request.headers.get('authorization');
        let user;

        if (authHeader && authHeader.startsWith('Bearer ')) {
            const { validateAccessToken, hasScope } = await import('@/lib/auth/middleware');
            const token = await validateAccessToken(request);

            if (!token) {
                throw new Error('Invalid token');
            }

            if (!hasScope(token, 'ai:chat')) {
                throw new Error('Insufficient scope. Required: ai:chat');
            }

            // Fetch user from DB
            user = await prisma.user.findUnique({
                where: { id: token.sub },
                include: { organization: true }
            });

            if (!user) {
                throw new Error('User not found');
            }
        } else {
            // Fallback to session auth
            const session = await getServerSession(authOptions) as any;
            if (!session?.user?.email) {
                throw new Error('Unauthorized');
            }

            // Ensure user exists with organization
            user = await userService.ensureUser({
                email: session.user.email,
                name: session.user.name,
                image: session.user.image
            });
        }

        const body = await request.json();
        return { user, body };
    }

    /**
     * Validates thread access permissions
     */
    static async validateThreadAccess(threadId: string, userId: string): Promise<any> {
        const threadData = await prisma.aIThread.findUnique({
            where: { id: threadId },
            select: {
                aiAbsorberMode: true,
                title: true,
                userId: true,
                collaborators: {
                    where: {
                        userId: userId,
                        acceptedAt: { not: null }
                    },
                    select: {
                        id: true,
                        role: true,
                        userId: true
                    }
                }
            }
        });

        if (!threadData) {
            throw new Error('Thread not found');
        }

        const isOwner = threadData.userId === userId;
        const collaborator = threadData.collaborators[0]; // Should only be one per user

        // Check if user has access at all
        if (!isOwner && !collaborator) {
            const error = new Error('Access denied. You do not have permission to access this thread.');
            (error as any).code = 'ACCESS_REVOKED';
            throw error;
        }

        // Check permissions
        if (!isOwner && collaborator) {
            if (collaborator.role === 'VIEWER') {
                const error = new Error('View-only access. You cannot send messages in this thread.');
                (error as any).code = 'INSUFFICIENT_PERMISSIONS';
                throw error;
            }
        }

        return threadData;
    }
}
