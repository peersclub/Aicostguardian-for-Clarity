import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { prisma } from '@/lib/prisma';

// Force dynamic rendering
export const dynamic = 'force-dynamic';

/**
 * GET /api/organization/structure
 * Get complete organization structure including departments and teams
 */
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions) as any;
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = session.user.id;

    // Get user's organization
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        organization: {
          include: {
            departments: {
              where: { isActive: true },
              include: {
                manager: {
                  select: {
                    id: true,
                    name: true,
                    email: true,
                    image: true,
                  },
                },
                users: {
                  select: {
                    id: true,
                    name: true,
                    email: true,
                    image: true,
                    jobTitle: true,
                  },
                },
                _count: {
                  select: {
                    users: true,
                  },
                },
              },
              orderBy: { name: 'asc' },
            },
            users: {
              select: {
                id: true,
                name: true,
                email: true,
                image: true,
                role: true,
                jobTitle: true,
                departmentId: true,
                lastActiveAt: true,
                createdAt: true,
              },
              orderBy: { name: 'asc' },
            },
            _count: {
              select: {
                users: true,
                departments: true,
              },
            },
          },
        },
        department: true,
      },
    });

    if (!user?.organizationId || !user.organization) {
      return NextResponse.json({
        error: 'User not associated with an organization'
      }, { status: 400 });
    }

    // Get organization statistics
    const stats = await prisma.$transaction([
      // Active users in last 7 days
      prisma.user.count({
        where: {
          organizationId: user.organizationId,
          lastActiveAt: {
            gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
          },
        },
      }),
      // Total threads
      prisma.aIThread.count({
        where: {
          organizationId: user.organizationId,
        },
      }),
      // Total API keys
      prisma.apiKey.count({
        where: {
          organizationId: user.organizationId,
          isActive: true,
        },
      }),
    ]);

    const [activeUsers, totalThreads, totalApiKeys] = stats;

    return NextResponse.json({
      organization: user.organization,
      currentUser: {
        id: user.id,
        role: user.role,
        department: user.department,
        isOrgAdmin: user.role === 'ADMIN' || user.role === 'SUPER_ADMIN',
      },
      statistics: {
        activeUsers,
        totalThreads,
        totalApiKeys,
        totalUsers: user.organization._count.users,
        totalDepartments: user.organization._count.departments,
      },
    });
  } catch (error) {
    console.error('Error fetching organization structure:', error);
    return NextResponse.json(
      { error: 'Failed to fetch organization structure' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/organization/structure
 * Create a new department
 */
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions) as any;
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = session.user.id;
    const body = await request.json();

    // Validate request
    const { name, description, managerId, monthlyBudget } = body;
    if (!name) {
      return NextResponse.json(
        { error: 'Department name is required' },
        { status: 400 }
      );
    }

    // Check if user is an admin
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        organizationId: true,
        role: true,
      },
    });

    if (!user?.organizationId) {
      return NextResponse.json(
        { error: 'User not associated with an organization' },
        { status: 400 }
      );
    }

    if (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN') {
      return NextResponse.json(
        { error: 'Only admins can create departments' },
        { status: 403 }
      );
    }

    // Create slug from name
    const slug = name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

    // Create department
    const department = await prisma.department.create({
      data: {
        name,
        description,
        slug,
        organizationId: user.organizationId,
        managerId,
        monthlyBudget: monthlyBudget ? parseFloat(monthlyBudget) : null,
        color: generateDepartmentColor(name),
      },
      include: {
        manager: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
        _count: {
          select: {
            users: true,
          },
        },
      },
    });

    // Create audit log
    await prisma.auditLog.create({
      data: {
        userId,
        action: 'DEPARTMENT_CREATED',
        severity: 'LOW',
        targetType: 'Department',
        targetId: department.id,
        metadata: {
          departmentName: name,
          organizationId: user.organizationId,
        },
      },
    });

    return NextResponse.json(department);
  } catch (error) {
    console.error('Error creating department:', error);
    return NextResponse.json(
      { error: 'Failed to create department' },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/organization/structure
 * Update department or move users between departments
 */
export async function PATCH(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions) as any;
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = session.user.id;
    const body = await request.json();
    const { action, departmentId, userIds, updates } = body;

    // Check admin permissions
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        organizationId: true,
        role: true,
      },
    });

    if (!user?.organizationId) {
      return NextResponse.json(
        { error: 'User not associated with an organization' },
        { status: 400 }
      );
    }

    if (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN') {
      return NextResponse.json(
        { error: 'Only admins can modify departments' },
        { status: 403 }
      );
    }

    switch (action) {
      case 'UPDATE_DEPARTMENT':
        if (!departmentId || !updates) {
          return NextResponse.json(
            { error: 'Department ID and updates are required' },
            { status: 400 }
          );
        }

        const updatedDepartment = await prisma.department.update({
          where: {
            id: departmentId,
            organizationId: user.organizationId,
          },
          data: updates,
          include: {
            manager: true,
            _count: {
              select: { users: true },
            },
          },
        });

        return NextResponse.json(updatedDepartment);

      case 'MOVE_USERS':
        if (!userIds || !Array.isArray(userIds)) {
          return NextResponse.json(
            { error: 'User IDs are required' },
            { status: 400 }
          );
        }

        // Validate users are members of this org via OrganizationMember table
        const validMembers = await prisma.organizationMember.findMany({
          where: {
            userId: { in: userIds },
            organizationId: user.organizationId,
            isActive: true
          },
          select: { userId: true }
        });

        const validUserIds = validMembers.map(m => m.userId);

        const result = await prisma.user.updateMany({
          where: {
            id: { in: validUserIds },
          },
          data: {
            departmentId: departmentId || null,
          },
        });

        return NextResponse.json({
          success: true,
          updated: result.count,
        });

      default:
        return NextResponse.json(
          { error: 'Invalid action' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('Error updating organization structure:', error);
    return NextResponse.json(
      { error: 'Failed to update organization structure' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/organization/structure
 * Delete a department (moves users to unassigned)
 */
export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions) as any;
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const departmentId = searchParams.get('departmentId');

    if (!departmentId) {
      return NextResponse.json(
        { error: 'Department ID is required' },
        { status: 400 }
      );
    }

    const userId = session.user.id;

    // Check admin permissions
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        organizationId: true,
        role: true,
      },
    });

    if (!user?.organizationId) {
      return NextResponse.json(
        { error: 'User not associated with an organization' },
        { status: 400 }
      );
    }

    if (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN') {
      return NextResponse.json(
        { error: 'Only admins can delete departments' },
        { status: 403 }
      );
    }

    // Move all users to unassigned before deleting
    await prisma.user.updateMany({
      where: {
        departmentId,
        organizationId: user.organizationId,
      },
      data: {
        departmentId: null,
      },
    });

    // Delete the department
    await prisma.department.delete({
      where: {
        id: departmentId,
        organizationId: user.organizationId,
      },
    });

    // Create audit log
    await prisma.auditLog.create({
      data: {
        userId,
        action: 'DEPARTMENT_DELETED',
        severity: 'MEDIUM',
        targetType: 'Department',
        targetId: departmentId,
        metadata: {
          organizationId: user.organizationId,
        },
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting department:', error);
    return NextResponse.json(
      { error: 'Failed to delete department' },
      { status: 500 }
    );
  }
}

// Helper function to generate department colors
function generateDepartmentColor(name: string): string {
  const colors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A',
    '#98D8C8', '#6C5CE7', '#A8E6CF', '#FFD3B6',
    '#FFAAA5', '#FF8B94', '#A8DADC', '#457B9D',
  ];

  const hash = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return colors[hash % colors.length];
}