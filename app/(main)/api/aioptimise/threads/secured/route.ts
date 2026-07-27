import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import {
  withOrganizationContext,
  OrganizationContext,
  validateResourceAccess,
  checkPermission,
  createAuditLog,
  getOrganizationUserIds,
} from '@/lib/middleware/organization-context';

// Force dynamic rendering
export const dynamic = 'force-dynamic';

/**
 * GET /api/aioptimise/threads/secured
 * Get threads with organization isolation
 */
export const GET = withOrganizationContext(
  async (request: NextRequest, context: OrganizationContext) => {
    try {
      const { searchParams } = new URL(request.url);
      const page = parseInt(searchParams.get('page') || '1');
      const limit = parseInt(searchParams.get('limit') || '20');
      const search = searchParams.get('search') || '';
      const threadType = searchParams.get('type');
      const departmentId = searchParams.get('departmentId');

      const skip = (page - 1) * limit;

      // Build where clause with organization isolation
      const whereClause: any = {
        OR: [
          // User's own threads
          { userId: context.userId },
          // Threads where user is a collaborator
          {
            collaborators: {
              some: {
                userId: context.userId,
                acceptedAt: { not: null },
              },
            },
          },
          // Organization threads (if user is admin)
          ...(context.isOrgAdmin
            ? [{
                organizationId: context.organizationId,
              }]
            : []),
        ],
        // Exclude archived unless specifically requested
        isArchived: searchParams.get('archived') === 'true',
      };

      // Add search filter
      if (search) {
        whereClause.AND = [
          {
            OR: [
              { title: { contains: search, mode: 'insensitive' } },
              { description: { contains: search, mode: 'insensitive' } },
            ],
          },
        ];
      }

      // Add thread type filter
      if (threadType) {
        whereClause.threadType = threadType;
      }

      // Add department filter (for admins only)
      if (departmentId && context.isOrgAdmin) {
        const deptUserIds = await prisma.user.findMany({
          where: { departmentId },
          select: { id: true },
        });
        whereClause.userId = { in: deptUserIds.map(u => u.id) };
      }

      // Execute queries
      const [threads, totalCount] = await prisma.$transaction([
        prisma.aIThread.findMany({
          where: whereClause,
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                image: true,
                department: {
                  select: {
                    id: true,
                    name: true,
                  },
                },
              },
            },
            collaborators: {
              include: {
                user: {
                  select: {
                    id: true,
                    name: true,
                    email: true,
                    image: true,
                  },
                },
              },
            },
            analytics: {
              select: {
                averageLatency: true,
                totalCost: true,
                totalTokens: true,
              },
            },
            _count: {
              select: {
                messages: true,
                collaborators: true,
              },
            },
          },
          orderBy: [
            { isPinned: 'desc' },
            { lastMessageAt: 'desc' },
            { createdAt: 'desc' },
          ],
          skip,
          take: limit,
        }),
        prisma.aIThread.count({ where: whereClause }),
      ]);

      // Add organization context to response
      const threadsWithContext = threads.map(thread => ({
        ...thread,
        isOwner: thread.userId === context.userId,
        canEdit: checkPermission(context, 'EDIT', thread.userId),
        canDelete: checkPermission(context, 'DELETE', thread.userId),
        organizationId: thread.organizationId || context.organizationId,
      }));

      return NextResponse.json({
        threads: threadsWithContext,
        pagination: {
          page,
          limit,
          total: totalCount,
          pages: Math.ceil(totalCount / limit),
        },
        context: {
          organizationId: context.organizationId,
          departmentId: context.departmentId,
          isOrgAdmin: context.isOrgAdmin,
        },
      });
    } catch (error) {
      console.error('Error fetching threads:', error);
      return NextResponse.json(
        { error: 'Failed to fetch threads' },
        { status: 500 }
      );
    }
  }
);

/**
 * POST /api/aioptimise/threads/secured
 * Create a new thread with organization context
 */
export const POST = withOrganizationContext(
  async (request: NextRequest, context: OrganizationContext) => {
    try {
      const body = await request.json();
      const { title, description, threadType, tags } = body;

      if (!title) {
        return NextResponse.json(
          { error: 'Thread title is required' },
          { status: 400 }
        );
      }

      // Create thread with organization context
      const thread = await prisma.aIThread.create({
        data: {
          userId: context.userId,
          organizationId: context.organizationId, // Always set organizationId
          title,
          description,
          threadType: threadType || 'STANDARD',
          tags: tags || [],
          metadata: {
            createdBy: {
              userId: context.userId,
              departmentId: context.departmentId,
            },
          },
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              image: true,
            },
          },
        },
      });

      // Create audit log
      await createAuditLog(
        context,
        'THREAD_CREATED',
        'AIThread',
        thread.id,
        { title, threadType }
      );

      return NextResponse.json(thread);
    } catch (error) {
      console.error('Error creating thread:', error);
      return NextResponse.json(
        { error: 'Failed to create thread' },
        { status: 500 }
      );
    }
  }
);

/**
 * PATCH /api/aioptimise/threads/secured
 * Update a thread with permission checks
 */
export const PATCH = withOrganizationContext(
  async (request: NextRequest, context: OrganizationContext) => {
    try {
      const body = await request.json();
      const { threadId, updates } = body;

      if (!threadId) {
        return NextResponse.json(
          { error: 'Thread ID is required' },
          { status: 400 }
        );
      }

      // Validate access to thread
      const hasAccess = await validateResourceAccess('thread', threadId, context);
      if (!hasAccess) {
        return NextResponse.json(
          { error: 'Access denied to this thread' },
          { status: 403 }
        );
      }

      // Get thread to check permissions
      const thread = await prisma.aIThread.findUnique({
        where: { id: threadId },
        select: { userId: true },
      });

      if (!thread) {
        return NextResponse.json(
          { error: 'Thread not found' },
          { status: 404 }
        );
      }

      // Check edit permission
      if (!checkPermission(context, 'EDIT', thread.userId)) {
        return NextResponse.json(
          { error: 'You do not have permission to edit this thread' },
          { status: 403 }
        );
      }

      // Update thread
      const updatedThread = await prisma.aIThread.update({
        where: { id: threadId },
        data: {
          ...updates,
          updatedAt: new Date(),
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });

      // Create audit log
      await createAuditLog(
        context,
        'THREAD_UPDATED',
        'AIThread',
        threadId,
        { updates }
      );

      return NextResponse.json(updatedThread);
    } catch (error) {
      console.error('Error updating thread:', error);
      return NextResponse.json(
        { error: 'Failed to update thread' },
        { status: 500 }
      );
    }
  }
);

/**
 * DELETE /api/aioptimise/threads/secured
 * Delete a thread with permission checks
 */
export const DELETE = withOrganizationContext(
  async (request: NextRequest, context: OrganizationContext) => {
    try {
      const { searchParams } = new URL(request.url);
      const threadId = searchParams.get('threadId');

      if (!threadId) {
        return NextResponse.json(
          { error: 'Thread ID is required' },
          { status: 400 }
        );
      }

      // Validate access to thread
      const hasAccess = await validateResourceAccess('thread', threadId, context);
      if (!hasAccess) {
        return NextResponse.json(
          { error: 'Access denied to this thread' },
          { status: 403 }
        );
      }

      // Get thread to check permissions
      const thread = await prisma.aIThread.findUnique({
        where: { id: threadId },
        select: { userId: true, title: true },
      });

      if (!thread) {
        return NextResponse.json(
          { error: 'Thread not found' },
          { status: 404 }
        );
      }

      // Check delete permission
      if (!checkPermission(context, 'DELETE', thread.userId)) {
        return NextResponse.json(
          { error: 'You do not have permission to delete this thread' },
          { status: 403 }
        );
      }

      // Soft delete (archive) instead of hard delete
      await prisma.aIThread.update({
        where: { id: threadId },
        data: {
          isArchived: true,
          metadata: {
            ...(thread as any).metadata,
            archivedBy: context.userId,
            archivedAt: new Date().toISOString(),
          },
        },
      });

      // Create audit log
      await createAuditLog(
        context,
        'THREAD_DELETED',
        'AIThread',
        threadId,
        { title: thread.title }
      );

      return NextResponse.json({
        success: true,
        message: 'Thread archived successfully',
      });
    } catch (error) {
      console.error('Error deleting thread:', error);
      return NextResponse.json(
        { error: 'Failed to delete thread' },
        { status: 500 }
      );
    }
  }
);