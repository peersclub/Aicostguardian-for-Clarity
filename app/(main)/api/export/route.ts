import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { prisma } from '@/lib/prisma';
import { subMonths, format, startOfMonth, endOfMonth } from 'date-fns';
import * as XLSX from 'xlsx';

// Force dynamic rendering
export const dynamic = 'force-dynamic';

/**
 * GET /api/export
 * Export organization data in various formats
 */
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions) as any;
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const exportType = searchParams.get('type') || 'usage'; // usage | analytics | invoices | audit
    const exportFormat = searchParams.get('format') || 'csv'; // csv | json | xlsx | pdf
    const period = searchParams.get('period') || 'month'; // day | week | month | quarter | year | custom
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    const userId = session.user.id;

    // Get user's organization
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        organizationId: true,
        role: true,
        organization: {
          select: {
            name: true,
            id: true,
          },
        },
      },
    });

    if (!user?.organizationId) {
      return NextResponse.json(
        { error: 'User not associated with an organization' },
        { status: 400 }
      );
    }

    // Calculate date range
    const { start, end } = calculateDateRange(period, startDate, endDate);

    // Fetch data based on export type
    let data: any;
    let filename: string;

    switch (exportType) {
      case 'usage':
        data = await exportUsageData(user.organizationId, start, end);
        filename = `usage-report-${format(start, 'yyyy-MM-dd')}-to-${format(end, 'yyyy-MM-dd')}`;
        break;

      case 'analytics':
        data = await exportAnalyticsData(user.organizationId, start, end);
        filename = `analytics-report-${format(start, 'yyyy-MM-dd')}-to-${format(end, 'yyyy-MM-dd')}`;
        break;

      case 'invoices':
        data = await exportInvoiceData(user.organizationId, start, end);
        filename = `invoices-${format(start, 'yyyy-MM-dd')}-to-${format(end, 'yyyy-MM-dd')}`;
        break;

      case 'audit':
        if (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN') {
          return NextResponse.json(
            { error: 'Only admins can export audit logs' },
            { status: 403 }
          );
        }
        data = await exportAuditData(user.organizationId, start, end);
        filename = `audit-log-${format(start, 'yyyy-MM-dd')}-to-${format(end, 'yyyy-MM-dd')}`;
        break;

      default:
        return NextResponse.json(
          { error: 'Invalid export type' },
          { status: 400 }
        );
    }

    // Format data based on requested format
    let exportContent: any;
    let contentType: string;

    switch (exportFormat) {
      case 'csv':
        exportContent = convertToCSV(data);
        contentType = 'text/csv';
        filename += '.csv';
        break;

      case 'json':
        exportContent = JSON.stringify(data, null, 2);
        contentType = 'application/json';
        filename += '.json';
        break;

      case 'xlsx':
        exportContent = convertToXLSX(data);
        contentType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
        filename += '.xlsx';
        break;

      case 'pdf':
        exportContent = await generatePDF(data, exportType, user.organization?.name || 'Organization', start, end);
        contentType = 'application/pdf';
        filename += '.pdf';
        break;

      default:
        return NextResponse.json(
          { error: 'Invalid format' },
          { status: 400 }
        );
    }

    // Create audit log for export
    await prisma.auditLog.create({
      data: {
        userId,
        action: 'DATA_EXPORTED',
        severity: 'LOW',
        targetType: 'Export',
        targetId: user.organizationId,
        metadata: {
          exportType,
          format: exportFormat,
          period,
          startDate: start.toISOString(),
          endDate: end.toISOString(),
          filename,
        },
      },
    });

    // Return file as download
    const response = new NextResponse(exportContent, {
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Cache-Control': 'no-cache',
      },
    });

    return response;
  } catch (error) {
    console.error('Error exporting data:', error);
    return NextResponse.json(
      { error: 'Failed to export data' },
      { status: 500 }
    );
  }
}

// Helper functions

function calculateDateRange(
  period: string,
  startDate?: string | null,
  endDate?: string | null
): { start: Date; end: Date } {
  const now = new Date();

  switch (period) {
    case 'day':
      return {
        start: new Date(now.setHours(0, 0, 0, 0)),
        end: new Date(now.setHours(23, 59, 59, 999)),
      };

    case 'week':
      const weekStart = new Date(now);
      weekStart.setDate(now.getDate() - now.getDay());
      weekStart.setHours(0, 0, 0, 0);
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 6);
      weekEnd.setHours(23, 59, 59, 999);
      return { start: weekStart, end: weekEnd };

    case 'month':
      return {
        start: startOfMonth(now),
        end: endOfMonth(now),
      };

    case 'quarter':
      const quarter = Math.floor(now.getMonth() / 3);
      const quarterStart = new Date(now.getFullYear(), quarter * 3, 1);
      const quarterEnd = new Date(now.getFullYear(), (quarter + 1) * 3, 0, 23, 59, 59, 999);
      return { start: quarterStart, end: quarterEnd };

    case 'year':
      return {
        start: new Date(now.getFullYear(), 0, 1),
        end: new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999),
      };

    case 'custom':
      return {
        start: startDate ? new Date(startDate) : subMonths(now, 1),
        end: endDate ? new Date(endDate) : now,
      };

    default:
      return {
        start: startOfMonth(now),
        end: endOfMonth(now),
      };
  }
}

async function exportUsageData(organizationId: string, start: Date, end: Date) {
  const usage = await prisma.usageLog.findMany({
    where: {
      timestamp: { gte: start, lte: end },
      OR: [
        { organizationId },
        {
          user: { organizationId },
        },
      ],
    },
    include: {
      user: {
        select: {
          name: true,
          email: true,
          department: {
            select: { name: true },
          },
        },
      },
    },
    orderBy: { timestamp: 'desc' },
  });

  return usage.map(u => ({
    date: format(u.timestamp, 'yyyy-MM-dd HH:mm:ss'),
    user: u.user?.name || 'System',
    email: u.user?.email || '',
    department: u.user?.department?.name || 'Unassigned',
    provider: u.provider,
    model: u.model,
    promptTokens: u.promptTokens,
    completionTokens: u.completionTokens,
    totalTokens: u.totalTokens,
    cost: u.cost,
  }));
}

async function exportAnalyticsData(organizationId: string, start: Date, end: Date) {
  // Daily aggregated analytics
  const dailyAnalytics = await prisma.$queryRaw`
    SELECT
      DATE("createdAt") as date,
      provider,
      model,
      COUNT(*) as requests,
      SUM("promptTokens") as prompt_tokens,
      SUM("completionTokens") as completion_tokens,
      SUM("totalTokens") as total_tokens,
      SUM(cost) as total_cost,
      AVG(cost) as avg_cost,
      AVG(latency) as avg_latency
    FROM "UsageLog"
    WHERE ("organizationId" = ${organizationId} OR "userId" IN (
      SELECT id FROM "User" WHERE "organizationId" = ${organizationId}
    ))
    AND "createdAt" >= ${start}
    AND "createdAt" <= ${end}
    GROUP BY DATE("createdAt"), provider, model
    ORDER BY date DESC, total_cost DESC
  `;

  return dailyAnalytics;
}

async function exportInvoiceData(organizationId: string, start: Date, end: Date) {
  // Generate invoice-ready data
  const organization = await prisma.organization.findUnique({
    where: { id: organizationId },
    select: {
      name: true,
      billingEmail: true,
      website: true,
    },
  });

  const usageSummary = await prisma.usageLog.aggregate({
    where: {
      timestamp: { gte: start, lte: end },
      OR: [
        { organizationId },
        {
          user: { organizationId },
        },
      ],
    },
    _sum: {
      cost: true,
      totalTokens: true,
    },
    _count: true,
  });

  const departmentCosts = await prisma.$queryRaw`
    SELECT
      d.name as department,
      COUNT(ul.id) as requests,
      SUM(ul.cost) as total_cost
    FROM "UsageLog" ul
    JOIN "User" u ON ul."userId" = u.id
    LEFT JOIN "Department" d ON u."departmentId" = d.id
    WHERE u."organizationId" = ${organizationId}
    AND ul."createdAt" >= ${start}
    AND ul."createdAt" <= ${end}
    GROUP BY d.id, d.name
    ORDER BY total_cost DESC
  `;

  return {
    invoice: {
      organization: organization?.name,
      billingEmail: organization?.billingEmail,
      period: `${format(start, 'MMM dd, yyyy')} - ${format(end, 'MMM dd, yyyy')}`,
      generatedAt: new Date().toISOString(),
    },
    summary: {
      totalCost: usageSummary._sum.cost || 0,
      totalTokens: usageSummary._sum.totalTokens || 0,
      totalRequests: usageSummary._count || 0,
    },
    departmentBreakdown: departmentCosts,
  };
}

async function exportAuditData(organizationId: string, start: Date, end: Date) {
  const auditLogs = await prisma.auditLog.findMany({
    where: {
      createdAt: { gte: start, lte: end },
      user: { organizationId },
    },
    include: {
      user: {
        select: {
          name: true,
          email: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  return auditLogs.map(log => ({
    timestamp: format(log.createdAt, 'yyyy-MM-dd HH:mm:ss'),
    user: log.user?.name || 'System',
    email: log.user?.email || '',
    action: log.action,
    severity: log.severity,
    targetType: log.targetType || '',
    targetId: log.targetId || '',
    metadata: JSON.stringify(log.metadata),
  }));
}

function convertToCSV(data: any[]): string {
  if (!data || data.length === 0) {
    return 'No data available';
  }

  // Get headers from first object
  const headers = Object.keys(data[0]);
  const csvRows = [];

  // Add headers
  csvRows.push(headers.join(','));

  // Add data rows
  for (const row of data) {
    const values = headers.map(header => {
      const value = row[header];
      // Escape commas and quotes in values
      if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
        return `"${value.replace(/"/g, '""')}"`;
      }
      return value ?? '';
    });
    csvRows.push(values.join(','));
  }

  return csvRows.join('\n');
}

function convertToXLSX(data: any[]): Buffer {
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Export');

  // Auto-size columns
  const maxWidth = 50;
  const cols = Object.keys(data[0] || {}).map(key => ({
    wch: Math.min(maxWidth, Math.max(key.length, ...data.map(row => String(row[key] || '').length))),
  }));
  ws['!cols'] = cols;

  return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
}

async function generatePDF(data: any, type: string, orgName: string, start: Date, end: Date): Promise<Buffer> {
  // For now, return a simple JSON representation
  // In production, you would use a library like puppeteer or pdfkit to generate a proper PDF
  const pdfContent = {
    title: `${type.charAt(0).toUpperCase() + type.slice(1)} Report`,
    organization: orgName,
    period: `${format(start, 'MMM dd, yyyy')} - ${format(end, 'MMM dd, yyyy')}`,
    generatedAt: new Date().toISOString(),
    data: data,
  };

  // This is a placeholder - in production, generate actual PDF
  return Buffer.from(JSON.stringify(pdfContent, null, 2));
}