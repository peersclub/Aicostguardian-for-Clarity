import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { prisma } from '@/lib/prisma';

// Force dynamic rendering
export const dynamic = 'force-dynamic';

/**
 * GET /api/organization/settings
 * Get organization settings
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

    // Check if user is admin
    if (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN') {
      return NextResponse.json(
        { error: 'Only admins can view organization settings' },
        { status: 403 }
      );
    }

    // Get organization with all settings
    const organization = await prisma.organization.findUnique({
      where: { id: user.organizationId },
      select: {
        id: true,
        name: true,
        domain: true,
        description: true,
        website: true,
        logo: true,
        primaryColor: true,
        contactEmail: true,
        subscription: true,
        industry: true,
        size: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!organization) {
      return NextResponse.json(
        { error: 'Organization not found' },
        { status: 404 }
      );
    }

    // Format settings response
    const settings = {
      // General
      name: organization.name,
      domain: organization.domain,
      description: organization.description || '',
      website: organization.website || '',
      logo: organization.logo || '',
      primaryColor: organization.primaryColor || '#6366f1',
      industry: organization.industry || '',
      size: organization.size || '',
      timezone: 'UTC',

      // Billing & Contact
      billingEmail: organization.contactEmail || '',
      spendingLimit: 10000,
      alertThreshold: 80,
      autoRecharge: false,
      rechargeAmount: 1000,

      // Security (defaults)
      enforce2FA: false,
      ipWhitelist: [],
      sessionTimeout: 60,
      passwordPolicy: {
        minLength: 8,
        requireUppercase: true,
        requireNumbers: true,
        requireSpecialChars: false,
      },

      // Notifications (defaults)
      emailNotifications: true,
      slackWebhook: '',
      notifyOnBudgetAlert: true,
      notifyOnNewUser: true,
      notifyOnHighUsage: true,

      // Integrations
      stripeEnabled: false,
      sendgridEnabled: !!process.env.SENDGRID_API_KEY,
      slackEnabled: false,
      ssoEnabled: false,
      ssoProvider: '',
      subscription: organization.subscription,
    };

    return NextResponse.json(settings);
  } catch (error) {
    console.error('Error fetching organization settings:', error);
    return NextResponse.json(
      { error: 'Failed to fetch organization settings' },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/organization/settings
 * Update organization settings
 */
export async function PATCH(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions) as any;
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = session.user.id;
    const body = await request.json();
    const { section, settings } = body;

    // Get user's organization and check admin status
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
        { error: 'Only admins can update organization settings' },
        { status: 403 }
      );
    }

    // Prepare update data based on section
    let updateData: any = {};

    switch (section) {
      case 'general':
        updateData = {
          name: settings.name,
          description: settings.description,
          website: settings.website,
          settings: {
            ...(await getExistingSettings(user.organizationId)),
            timezone: settings.timezone,
          },
        };
        break;

      case 'billing':
        updateData = {
          billingEmail: settings.billingEmail,
          spendingLimit: settings.spendingLimit,
          alertThreshold: settings.alertThreshold,
          settings: {
            ...(await getExistingSettings(user.organizationId)),
            autoRecharge: settings.autoRecharge,
            rechargeAmount: settings.rechargeAmount,
          },
        };
        break;

      case 'security':
        updateData = {
          settings: {
            ...(await getExistingSettings(user.organizationId)),
            enforce2FA: settings.enforce2FA,
            ipWhitelist: settings.ipWhitelist,
            sessionTimeout: settings.sessionTimeout,
            passwordPolicy: settings.passwordPolicy,
          },
        };
        break;

      case 'notifications':
        updateData = {
          settings: {
            ...(await getExistingSettings(user.organizationId)),
            emailNotifications: settings.emailNotifications,
            slackWebhook: settings.slackWebhook,
            notifyOnBudgetAlert: settings.notifyOnBudgetAlert,
            notifyOnNewUser: settings.notifyOnNewUser,
            notifyOnHighUsage: settings.notifyOnHighUsage,
          },
        };
        break;

      case 'integrations':
        updateData = {
          settings: {
            ...(await getExistingSettings(user.organizationId)),
            ssoProvider: settings.ssoProvider,
          },
        };
        break;

      default:
        return NextResponse.json(
          { error: 'Invalid section specified' },
          { status: 400 }
        );
    }

    // Update organization
    const updatedOrg = await prisma.organization.update({
      where: { id: user.organizationId },
      data: updateData,
    });

    // Create audit log
    await prisma.auditLog.create({
      data: {
        userId,
        action: 'ORGANIZATION_SETTINGS_UPDATED',
        severity: 'LOW',
        targetType: 'Organization',
        targetId: user.organizationId,
        metadata: {
          section,
          changes: updateData,
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: `${section} settings updated successfully`,
    });
  } catch (error) {
    console.error('Error updating organization settings:', error);
    return NextResponse.json(
      { error: 'Failed to update organization settings' },
      { status: 500 }
    );
  }
}

// Helper function to get existing settings
async function getExistingSettings(organizationId: string) {
  const org = await prisma.organization.findUnique({
    where: { id: organizationId },
    select: { settings: true },
  });
  return org?.settings || {};
}