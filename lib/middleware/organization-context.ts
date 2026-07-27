import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { prisma } from '@/lib/prisma';

export interface OrganizationContext {
  userId: string
  organizationId: string
  departmentId?: string
  role: string
  isOrgAdmin: boolean
}

/**
 * Middleware to ensure organization context and data isolation
 * This should be used in all API routes that access organization data
 */
export function withOrganizationContext(
  handler: (req: NextRequest, context: OrganizationContext) => Promise<NextResponse>
) {
  return async (req: NextRequest): Promise<NextResponse> => {
    try {
      // Get session
      const session = await getServerSession(authOptions) as any;

      if (!session?.user?.id) {
        return NextResponse.json(
          { error: 'Unauthorized - Please sign in' },
          { status: 401 }
        );
      }

      const userId = session.user.id;

      // Get user with organization context
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          organizationId: true,
          departmentId: true,
          role: true,
          organization: {
            select: {
              id: true,
              isActive: true,
            },
          },
        },
      });

      if (!user) {
        return NextResponse.json(
          { error: 'User not found' },
          { status: 404 }
        );
      }

      if (!user.organizationId) {
        return NextResponse.json(
          { error: 'User not associated with an organization' },
          { status: 403 }
        );
      }

      if (!user.organization?.isActive) {
        return NextResponse.json(
          { error: 'Organization is inactive' },
          { status: 403 }
        );
      }

      // Build organization context
      const context: OrganizationContext = {
        userId: user.id,
        organizationId: user.organizationId,
        departmentId: user.departmentId || undefined,
        role: user.role,
        isOrgAdmin: user.role === 'ADMIN' || user.role === 'SUPER_ADMIN',
      };

      // Call the handler with context
      return handler(req, context);
    } catch (error) {
      console.error('Organization context error:', error);
      return NextResponse.json(
        { error: 'Failed to establish organization context' },
        { status: 500 }
      );
    }
  };
}

/**
 * Helper to add organizationId filter to Prisma queries
 */
export function addOrganizationFilter(
  where: any,
  organizationId: string,
  options?: {
    userField?: string // Field name for user relation (default: 'userId')
    directOrgField?: boolean // If the model has organizationId directly
  }
): any {
  const { userField = 'userId', directOrgField = false } = options || {};

  if (directOrgField) {
    // Model has organizationId field directly
    return {
      ...where,
      organizationId,
    };
  } else {
    // Model is related to user, need to join
    return {
      ...where,
      [userField]: {
        ...(where[userField] || {}),
        organizationId,
      },
    };
  }
}

/**
 * Validate that a user has access to a specific resource
 */
export async function validateResourceAccess(
  resourceType: 'thread' | 'apiKey' | 'user',
  resourceId: string,
  context: OrganizationContext
): Promise<boolean> {
  switch (resourceType) {
    case 'thread':
      const thread = await prisma.aIThread.findFirst({
        where: {
          id: resourceId,
          OR: [
            { organizationId: context.organizationId },
            { userId: context.userId },
            {
              collaborators: {
                some: { userId: context.userId },
              },
            },
          ],
        },
      });
      return !!thread;

    case 'apiKey':
      const apiKey = await prisma.apiKey.findFirst({
        where: {
          id: resourceId,
          organizationId: context.organizationId,
        },
      });
      return !!apiKey;

    case 'user':
      const user = await prisma.user.findFirst({
        where: {
          id: resourceId,
          organizationId: context.organizationId,
        },
      });
      return !!user;

    default:
      return false;
  }
}

/**
 * Get all user IDs in the same organization
 */
export async function getOrganizationUserIds(organizationId: string): Promise<string[]> {
  const users = await prisma.user.findMany({
    where: { organizationId },
    select: { id: true },
  });
  return users.map(u => u.id);
}

/**
 * Get all user IDs in a specific department
 */
export async function getDepartmentUserIds(departmentId: string): Promise<string[]> {
  const users = await prisma.user.findMany({
    where: { departmentId },
    select: { id: true },
  });
  return users.map(u => u.id);
}

/**
 * Check if user has permission for an action
 */
export function checkPermission(
  context: OrganizationContext,
  permission: 'VIEW' | 'EDIT' | 'DELETE' | 'ADMIN',
  resourceOwnerId?: string
): boolean {
  switch (permission) {
    case 'VIEW':
      return true; // All org members can view

    case 'EDIT':
      // Can edit if admin, or if owner of resource
      return context.isOrgAdmin || (resourceOwnerId === context.userId);

    case 'DELETE':
      // Can delete if admin, or if owner of resource
      return context.isOrgAdmin || (resourceOwnerId === context.userId);

    case 'ADMIN':
      // Only org admins
      return context.isOrgAdmin;

    default:
      return false;
  }
}

/**
 * Create audit log entry for organization actions
 */
export async function createAuditLog(
  context: OrganizationContext,
  action: string,
  targetType: string,
  targetId: string,
  metadata?: any
) {
  try {
    await prisma.auditLog.create({
      data: {
        userId: context.userId,
        action,
        severity: 'LOW',
        targetType,
        targetId,
        metadata: {
          ...metadata,
          organizationId: context.organizationId,
          departmentId: context.departmentId,
          timestamp: new Date().toISOString(),
        },
      },
    });
  } catch (error) {
    console.error('Failed to create audit log:', error);
    // Don't throw - audit logging should not break the main operation
  }
}