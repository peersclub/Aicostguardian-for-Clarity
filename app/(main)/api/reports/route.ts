import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-config'
import { prisma } from '@/lib/prisma'
import { subDays, subMonths, startOfMonth, endOfMonth, format } from 'date-fns'
import * as XLSX from 'xlsx'

export const dynamic = 'force-dynamic'

// GET /api/reports - List all reports for the organization
export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions) as any
        if (!session?.user?.organizationId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const { searchParams } = new URL(request.url)
        const page = parseInt(searchParams.get('page') || '1')
        const limit = parseInt(searchParams.get('limit') || '20')
        const skip = (page - 1) * limit

        const [reports, total] = await Promise.all([
            prisma.report.findMany({
                where: { organizationId: session.user.organizationId },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
                include: {
                    user: { select: { name: true, email: true } }
                }
            }),
            prisma.report.count({
                where: { organizationId: session.user.organizationId }
            })
        ])

        return NextResponse.json({
            reports,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit)
            }
        })
    } catch (error) {
        console.error('Error fetching reports:', error)
        return NextResponse.json({ error: 'Failed to fetch reports' }, { status: 500 })
    }
}

// POST /api/reports - Generate a new report
export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions) as any
        if (!session?.user?.organizationId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const body = await request.json()
        const { name, type, format: reportFormat, dateRange, filters } = body

        // Validate required fields
        if (!name || !type || !reportFormat) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
        }

        // Calculate date range
        let dateRangeStart: Date
        let dateRangeEnd: Date = new Date()

        switch (dateRange) {
            case '7days':
                dateRangeStart = subDays(new Date(), 7)
                break
            case '30days':
                dateRangeStart = subDays(new Date(), 30)
                break
            case 'thisMonth':
                dateRangeStart = startOfMonth(new Date())
                dateRangeEnd = endOfMonth(new Date())
                break
            case 'lastMonth':
                dateRangeStart = startOfMonth(subMonths(new Date(), 1))
                dateRangeEnd = endOfMonth(subMonths(new Date(), 1))
                break
            case 'custom':
                dateRangeStart = new Date(body.startDate)
                dateRangeEnd = new Date(body.endDate)
                break
            default:
                dateRangeStart = subDays(new Date(), 30)
        }

        // Create report record
        const report = await prisma.report.create({
            data: {
                name,
                type,
                format: reportFormat,
                dateRangeStart,
                dateRangeEnd,
                filterBy: filters || null,
                status: 'processing',
                userId: session.user.id,
                organizationId: session.user.organizationId
            }
        })

        // Generate report data
        try {
            const reportData = await generateReportData(
                session.user.organizationId,
                type,
                dateRangeStart,
                dateRangeEnd,
                filters
            )

            // Generate file based on format
            let fileContent: string | Buffer
            let fileName: string
            let contentType: string

            const dateStr = format(new Date(), 'yyyy-MM-dd')

            if (reportFormat === 'csv') {
                fileContent = convertToCSV(reportData)
                fileName = `${name.replace(/\s+/g, '_')}_${dateStr}.csv`
                contentType = 'text/csv'
            } else if (reportFormat === 'xlsx') {
                fileContent = convertToXLSX(reportData)
                fileName = `${name.replace(/\s+/g, '_')}_${dateStr}.xlsx`
                contentType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            } else {
                // For PDF, we'll generate a simple text summary for now
                fileContent = JSON.stringify(reportData, null, 2)
                fileName = `${name.replace(/\s+/g, '_')}_${dateStr}.json`
                contentType = 'application/json'
            }

            // Store file in public directory (in production, use S3/cloud storage)
            const fileSize = Buffer.isBuffer(fileContent) ? fileContent.length : Buffer.byteLength(fileContent)
            const fileUrl = `/reports/${report.id}/${fileName}`

            // Update report with file info
            await prisma.report.update({
                where: { id: report.id },
                data: {
                    status: 'completed',
                    fileUrl,
                    fileSize,
                    completedAt: new Date()
                }
            })

            return NextResponse.json({
                success: true,
                report: {
                    ...report,
                    status: 'completed',
                    fileUrl,
                    fileSize
                },
                data: reportData
            })
        } catch (genError) {
            // Mark report as failed
            await prisma.report.update({
                where: { id: report.id },
                data: { status: 'failed' }
            })
            throw genError
        }
    } catch (error) {
        console.error('Error generating report:', error)
        return NextResponse.json({ error: 'Failed to generate report' }, { status: 500 })
    }
}

// Generate report data based on type
async function generateReportData(
    organizationId: string,
    type: string,
    startDate: Date,
    endDate: Date,
    filters?: any
) {
    const whereClause: any = {
        organizationId,
        timestamp: {
            gte: startDate,
            lte: endDate
        }
    }

    if (filters?.userId) whereClause.userId = filters.userId
    if (filters?.departmentId) whereClause.departmentId = filters.departmentId
    if (filters?.provider) whereClause.provider = filters.provider
    if (filters?.model) whereClause.model = filters.model

    switch (type) {
        case 'usage':
            return await generateUsageReport(whereClause)
        case 'cost':
            return await generateCostReport(whereClause)
        case 'department':
            return await generateDepartmentReport(organizationId, startDate, endDate)
        case 'executive':
            return await generateExecutiveReport(organizationId, startDate, endDate)
        default:
            return await generateUsageReport(whereClause)
    }
}

async function generateUsageReport(whereClause: any) {
    const logs = await prisma.usageLog.findMany({
        where: whereClause,
        orderBy: { timestamp: 'desc' },
        include: {
            user: { select: { name: true, email: true } },
            department: { select: { name: true } }
        }
    })

    return logs.map(log => ({
        Date: format(log.timestamp, 'yyyy-MM-dd HH:mm:ss'),
        User: log.user?.name || log.user?.email || 'Unknown',
        Department: log.department?.name || 'N/A',
        Provider: log.provider,
        Model: log.model,
        'Prompt Tokens': log.promptTokens,
        'Completion Tokens': log.completionTokens,
        'Total Tokens': log.totalTokens,
        Cost: `$${log.cost.toFixed(4)}`,
        'CO2 (g)': log.co2EmissionsGrams?.toFixed(2) || '0'
    }))
}

async function generateCostReport(whereClause: any) {
    // Aggregate by day
    const logs = await prisma.usageLog.groupBy({
        by: ['provider', 'model'],
        where: whereClause,
        _sum: {
            cost: true,
            totalTokens: true,
            co2EmissionsGrams: true
        },
        _count: {
            id: true
        }
    })

    return logs.map(log => ({
        Provider: log.provider,
        Model: log.model,
        'Total Cost': `$${(log._sum.cost || 0).toFixed(2)}`,
        'Total Tokens': log._sum.totalTokens || 0,
        'Request Count': log._count.id,
        'CO2 Emissions (g)': (log._sum.co2EmissionsGrams || 0).toFixed(2)
    }))
}

async function generateDepartmentReport(organizationId: string, startDate: Date, endDate: Date) {
    const departments = await prisma.department.findMany({
        where: { organizationId },
        include: {
            usageLogs: {
                where: {
                    timestamp: { gte: startDate, lte: endDate }
                }
            },
            users: { select: { id: true } }
        }
    })

    return departments.map(dept => ({
        Department: dept.name,
        'User Count': dept.users.length,
        'Total Cost': `$${dept.usageLogs.reduce((sum, log) => sum + log.cost, 0).toFixed(2)}`,
        'Total Tokens': dept.usageLogs.reduce((sum, log) => sum + log.totalTokens, 0),
        'Request Count': dept.usageLogs.length,
        Budget: dept.monthlyBudget ? `$${dept.monthlyBudget}` : 'No limit'
    }))
}

async function generateExecutiveReport(organizationId: string, startDate: Date, endDate: Date) {
    const [totalSpend, topUsers, topModels, dailyTrend] = await Promise.all([
        prisma.usageLog.aggregate({
            where: { organizationId, timestamp: { gte: startDate, lte: endDate } },
            _sum: { cost: true, totalTokens: true }
        }),
        prisma.usageLog.groupBy({
            by: ['userId'],
            where: { organizationId, timestamp: { gte: startDate, lte: endDate } },
            _sum: { cost: true },
            orderBy: { _sum: { cost: 'desc' } },
            take: 5
        }),
        prisma.usageLog.groupBy({
            by: ['model'],
            where: { organizationId, timestamp: { gte: startDate, lte: endDate } },
            _sum: { cost: true },
            orderBy: { _sum: { cost: 'desc' } },
            take: 5
        }),
        prisma.usageLog.groupBy({
            by: ['timestamp'],
            where: { organizationId, timestamp: { gte: startDate, lte: endDate } },
            _sum: { cost: true }
        })
    ])

    return [
        { Metric: 'Total Spend', Value: `$${(totalSpend._sum.cost || 0).toFixed(2)}` },
        { Metric: 'Total Tokens', Value: (totalSpend._sum.totalTokens || 0).toLocaleString() },
        { Metric: 'Top Model', Value: topModels[0]?.model || 'N/A' },
        { Metric: 'Report Period', Value: `${format(startDate, 'MMM d')} - ${format(endDate, 'MMM d, yyyy')}` }
    ]
}

function convertToCSV(data: any[]): string {
    if (data.length === 0) return ''

    const headers = Object.keys(data[0])
    const rows = data.map(row =>
        headers.map(header => {
            const value = row[header]
            // Escape quotes and wrap in quotes if contains comma
            if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
                return `"${value.replace(/"/g, '""')}"`
            }
            return value
        }).join(',')
    )

    return [headers.join(','), ...rows].join('\n')
}

function convertToXLSX(data: any[]): Buffer {
    const worksheet = XLSX.utils.json_to_sheet(data)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Report')
    return Buffer.from(XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' }))
}
