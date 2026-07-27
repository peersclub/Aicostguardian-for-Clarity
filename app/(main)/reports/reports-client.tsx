'use client'

import { useEffect, useState } from 'react'
import { format } from 'date-fns'
import {
    BarChart3,
    Download,
    FileSpreadsheet,
    FileText,
    Loader2,
    Plus,
    RefreshCw,
    Trash2,
    CheckCircle,
    XCircle,
    Clock,
    Building2,
    DollarSign,
    Calendar,
    Filter
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useToast } from '@/components/ui/use-toast'

interface Report {
    id: string
    name: string
    type: string
    format: string
    dateRangeStart: string
    dateRangeEnd: string
    status: string
    fileUrl: string | null
    fileSize: number | null
    createdAt: string
    completedAt: string | null
    user: { name: string | null; email: string }
}

interface Department {
    id: string
    name: string
}

const REPORT_TYPES = [
    { value: 'usage', label: 'Usage Report', description: 'Detailed token usage by user and model', icon: BarChart3 },
    { value: 'cost', label: 'Cost Report', description: 'Cost breakdown by provider and model', icon: DollarSign },
    { value: 'department', label: 'Department Report', description: 'Usage and cost by department', icon: Building2 },
    { value: 'executive', label: 'Executive Summary', description: 'High-level metrics for leadership', icon: FileText },
]

const DATE_RANGES = [
    { value: '7days', label: 'Last 7 Days' },
    { value: '30days', label: 'Last 30 Days' },
    { value: 'thisMonth', label: 'This Month' },
    { value: 'lastMonth', label: 'Last Month' },
    { value: 'custom', label: 'Custom Range' },
]

const FORMATS = [
    { value: 'csv', label: 'CSV', icon: FileSpreadsheet },
    { value: 'xlsx', label: 'Excel', icon: FileSpreadsheet },
    { value: 'pdf', label: 'PDF', icon: FileText },
]

export default function ReportsClient() {
    const { toast } = useToast()
    const [reports, setReports] = useState<Report[]>([])
    const [loading, setLoading] = useState(true)
    const [generating, setGenerating] = useState(false)
    const [showModal, setShowModal] = useState(false)
    const [departments, setDepartments] = useState<Department[]>([])

    // Form state
    const [reportName, setReportName] = useState('')
    const [reportType, setReportType] = useState('usage')
    const [reportFormat, setReportFormat] = useState('csv')
    const [dateRange, setDateRange] = useState('30days')
    const [customStartDate, setCustomStartDate] = useState('')
    const [customEndDate, setCustomEndDate] = useState('')
    const [filterDepartment, setFilterDepartment] = useState('')

    useEffect(() => {
        fetchReports()
        fetchDepartments()
    }, [])

    const fetchReports = async () => {
        try {
            const res = await fetch('/api/reports')
            if (res.ok) {
                const data = await res.json()
                setReports(data.reports || [])
            }
        } catch (error) {
            console.error('Failed to fetch reports:', error)
            toast({
                title: 'Error',
                description: 'Failed to fetch reports',
                variant: 'destructive'
            })
        } finally {
            setLoading(false)
        }
    }

    const fetchDepartments = async () => {
        try {
            const res = await fetch('/api/organization/departments')
            if (res.ok) {
                const data = await res.json()
                setDepartments(data.departments || [])
            }
        } catch (error) {
            console.error('Failed to fetch departments:', error)
        }
    }

    const handleGenerateReport = async () => {
        if (!reportName.trim()) {
            toast({
                title: 'Validation Error',
                description: 'Please enter a report name',
                variant: 'destructive'
            })
            return
        }

        setGenerating(true)
        try {
            const res = await fetch('/api/reports', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: reportName,
                    type: reportType,
                    format: reportFormat,
                    dateRange,
                    startDate: dateRange === 'custom' ? customStartDate : undefined,
                    endDate: dateRange === 'custom' ? customEndDate : undefined,
                    filters: filterDepartment ? { departmentId: filterDepartment } : undefined
                })
            })

            if (res.ok) {
                const data = await res.json()
                setReports(prev => [data.report, ...prev])
                setShowModal(false)
                resetForm()
                toast({
                    title: 'Report Generated',
                    description: 'Your report is ready for download',
                })
            } else {
                const error = await res.json()
                toast({
                    title: 'Error',
                    description: error.error || 'Failed to generate report',
                    variant: 'destructive'
                })
            }
        } catch (error) {
            console.error('Failed to generate report:', error)
            toast({
                title: 'Error',
                description: 'Failed to generate report',
                variant: 'destructive'
            })
        } finally {
            setGenerating(false)
        }
    }

    const handleDeleteReport = async (id: string) => {
        if (!confirm('Are you sure you want to delete this report?')) return

        try {
            const res = await fetch(`/api/reports/${id}`, { method: 'DELETE' })
            if (res.ok) {
                setReports(prev => prev.filter(r => r.id !== id))
                toast({
                    title: 'Deleted',
                    description: 'Report has been deleted',
                })
            }
        } catch (error) {
            console.error('Failed to delete report:', error)
        }
    }

    const handleDownload = async (report: Report) => {
        if (!report.fileUrl) return

        try {
            const res = await fetch('/api/reports', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: report.name,
                    type: report.type,
                    format: report.format,
                    dateRange: 'custom',
                    startDate: report.dateRangeStart,
                    endDate: report.dateRangeEnd
                })
            })

            if (res.ok) {
                const data = await res.json()
                const content = report.format === 'csv'
                    ? convertToCSV(data.data)
                    : JSON.stringify(data.data, null, 2)

                const blob = new Blob([content], {
                    type: report.format === 'csv' ? 'text/csv' : 'application/json'
                })
                const url = URL.createObjectURL(blob)
                const a = document.createElement('a')
                a.href = url
                a.download = `${report.name.replace(/\s+/g, '_')}.${report.format}`
                a.click()
                URL.revokeObjectURL(url)
            }
        } catch (error) {
            console.error('Failed to download report:', error)
        }
    }

    const convertToCSV = (data: any[]) => {
        if (!data || data.length === 0) return ''
        const headers = Object.keys(data[0])
        const rows = data.map(row => headers.map(h => row[h]).join(','))
        return [headers.join(','), ...rows].join('\n')
    }

    const resetForm = () => {
        setReportName('')
        setReportType('usage')
        setReportFormat('csv')
        setDateRange('30days')
        setCustomStartDate('')
        setCustomEndDate('')
        setFilterDepartment('')
    }

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'completed':
                return <Badge variant="default" className="bg-green-500/10 text-green-500 border-green-500/20"><CheckCircle className="w-3 h-3 mr-1" />Completed</Badge>
            case 'failed':
                return <Badge variant="destructive"><XCircle className="w-3 h-3 mr-1" />Failed</Badge>
            case 'processing':
                return <Badge variant="secondary"><Loader2 className="w-3 h-3 mr-1 animate-spin" />Processing</Badge>
            default:
                return <Badge variant="outline"><Clock className="w-3 h-3 mr-1" />Pending</Badge>
        }
    }

    const formatFileSize = (bytes: number | null) => {
        if (!bytes) return '-'
        if (bytes < 1024) return `${bytes} B`
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    }

    return (
        <div className="container mx-auto py-8 px-4 max-w-7xl">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-bold">Reports</h1>
                    <p className="text-muted-foreground mt-1">Generate and download usage, cost, and analytics reports</p>
                </div>
                <div className="flex gap-3">
                    <Button variant="outline" onClick={fetchReports}>
                        <RefreshCw className="w-4 h-4 mr-2" />
                        Refresh
                    </Button>
                    <Button onClick={() => setShowModal(true)}>
                        <Plus className="w-4 h-4 mr-2" />
                        Generate Report
                    </Button>
                </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {REPORT_TYPES.map((type) => (
                    <Card
                        key={type.value}
                        className="cursor-pointer hover:border-primary/50 transition-colors"
                        onClick={() => {
                            setReportType(type.value)
                            setReportName(`${type.label} - ${format(new Date(), 'MMM d, yyyy')}`)
                            setShowModal(true)
                        }}
                    >
                        <CardHeader className="pb-2">
                            <type.icon className="w-8 h-8 text-primary mb-2" />
                            <CardTitle className="text-lg">{type.label}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <CardDescription>{type.description}</CardDescription>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Reports Table */}
            <Card>
                <CardHeader>
                    <CardTitle>Report History</CardTitle>
                    <CardDescription>View and manage your generated reports</CardDescription>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="flex items-center justify-center py-12">
                            <Loader2 className="w-8 h-8 text-primary animate-spin" />
                        </div>
                    ) : reports.length === 0 ? (
                        <div className="text-center py-12">
                            <BarChart3 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                            <h3 className="text-lg font-medium mb-2">No reports yet</h3>
                            <p className="text-muted-foreground mb-4">Generate your first report to get started</p>
                            <Button onClick={() => setShowModal(true)}>
                                <Plus className="w-4 h-4 mr-2" />
                                Generate Report
                            </Button>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b">
                                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Report</th>
                                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Type</th>
                                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground hidden md:table-cell">Date Range</th>
                                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Status</th>
                                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground hidden lg:table-cell">Size</th>
                                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground hidden lg:table-cell">Created</th>
                                        <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {reports.map((report) => (
                                        <tr key={report.id} className="border-b hover:bg-muted/50 transition-colors">
                                            <td className="py-3 px-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                                                        <FileText className="w-5 h-5 text-primary" />
                                                    </div>
                                                    <div>
                                                        <div className="font-medium">{report.name}</div>
                                                        <div className="text-xs text-muted-foreground">{report.format.toUpperCase()}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-3 px-4">
                                                <Badge variant="secondary" className="capitalize">{report.type}</Badge>
                                            </td>
                                            <td className="py-3 px-4 text-sm text-muted-foreground hidden md:table-cell">
                                                {format(new Date(report.dateRangeStart), 'MMM d')} - {format(new Date(report.dateRangeEnd), 'MMM d, yyyy')}
                                            </td>
                                            <td className="py-3 px-4">{getStatusBadge(report.status)}</td>
                                            <td className="py-3 px-4 text-sm text-muted-foreground hidden lg:table-cell">{formatFileSize(report.fileSize)}</td>
                                            <td className="py-3 px-4 text-sm text-muted-foreground hidden lg:table-cell">
                                                {format(new Date(report.createdAt), 'MMM d, yyyy')}
                                            </td>
                                            <td className="py-3 px-4">
                                                <div className="flex justify-end gap-2">
                                                    {report.status === 'completed' && (
                                                        <Button variant="ghost" size="sm" onClick={() => handleDownload(report)}>
                                                            <Download className="w-4 h-4" />
                                                        </Button>
                                                    )}
                                                    <Button variant="ghost" size="sm" onClick={() => handleDeleteReport(report.id)}>
                                                        <Trash2 className="w-4 h-4 text-destructive" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Generate Report Dialog */}
            <Dialog open={showModal} onOpenChange={setShowModal}>
                <DialogContent className="max-w-xl">
                    <DialogHeader>
                        <DialogTitle>Generate Report</DialogTitle>
                        <DialogDescription>Configure and generate a new report</DialogDescription>
                    </DialogHeader>

                    <div className="space-y-6 py-4">
                        {/* Report Name */}
                        <div className="space-y-2">
                            <Label htmlFor="name">Report Name</Label>
                            <Input
                                id="name"
                                value={reportName}
                                onChange={(e) => setReportName(e.target.value)}
                                placeholder="e.g., Monthly Usage Report - January 2026"
                            />
                        </div>

                        {/* Report Type */}
                        <div className="space-y-2">
                            <Label>Report Type</Label>
                            <div className="grid grid-cols-2 gap-3">
                                {REPORT_TYPES.map((type) => (
                                    <Card
                                        key={type.value}
                                        className={`cursor-pointer transition-colors ${reportType === type.value ? 'border-primary bg-primary/5' : 'hover:border-primary/50'
                                            }`}
                                        onClick={() => setReportType(type.value)}
                                    >
                                        <CardHeader className="p-3">
                                            <div className="flex items-center gap-2">
                                                <type.icon className={`w-4 h-4 ${reportType === type.value ? 'text-primary' : 'text-muted-foreground'}`} />
                                                <CardTitle className="text-sm">{type.label}</CardTitle>
                                            </div>
                                        </CardHeader>
                                    </Card>
                                ))}
                            </div>
                        </div>

                        {/* Date Range */}
                        <div className="space-y-2">
                            <Label>Date Range</Label>
                            <Select value={dateRange} onValueChange={setDateRange}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {DATE_RANGES.map((range) => (
                                        <SelectItem key={range.value} value={range.value}>{range.label}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {dateRange === 'custom' && (
                                <div className="grid grid-cols-2 gap-3 mt-2">
                                    <Input
                                        type="date"
                                        value={customStartDate}
                                        onChange={(e) => setCustomStartDate(e.target.value)}
                                    />
                                    <Input
                                        type="date"
                                        value={customEndDate}
                                        onChange={(e) => setCustomEndDate(e.target.value)}
                                    />
                                </div>
                            )}
                        </div>

                        {/* Format */}
                        <div className="space-y-2">
                            <Label>Export Format</Label>
                            <Select value={reportFormat} onValueChange={setReportFormat}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {FORMATS.map((fmt) => (
                                        <SelectItem key={fmt.value} value={fmt.value}>{fmt.label}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Department Filter */}
                        {departments.length > 0 && (
                            <div className="space-y-2">
                                <Label className="flex items-center gap-2">
                                    <Filter className="w-4 h-4" />
                                    Filter by Department (Optional)
                                </Label>
                                <Select value={filterDepartment} onValueChange={setFilterDepartment}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="All Departments" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="">All Departments</SelectItem>
                                        {departments.map((dept) => (
                                            <SelectItem key={dept.id} value={dept.id}>{dept.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        )}
                    </div>

                    <DialogFooter>
                        <Button variant="outline" onClick={() => { setShowModal(false); resetForm() }}>
                            Cancel
                        </Button>
                        <Button onClick={handleGenerateReport} disabled={generating || !reportName.trim()}>
                            {generating ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    Generating...
                                </>
                            ) : (
                                <>
                                    <BarChart3 className="w-4 h-4 mr-2" />
                                    Generate Report
                                </>
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
