export interface ExecutiveMetrics {
    totalSpend: number
    spendChange: number
    activeUsers: number
    userChange: number
    costPerUser: number
    costPerUserChange: number
    roi: number
    roiChange: number
}

export interface BusinessInsight {
    title: string
    description: string
    impact: string
    effort: 'low' | 'medium' | 'high'
    priority: 'low' | 'medium' | 'high' | 'urgent'
    category: 'cost' | 'performance' | 'security' | 'usage'
    confidence: number
    timeframe: string
    action: string
}

export interface ProviderMetric {
    id: string
    name: string
    spend: number
    share: number
    change: number
    trend: 'up' | 'down' | 'flat'
    status: 'optimal' | 'good' | 'review' | 'critical'
    performance: number
    reliability: number
    costEfficiency: number
    recommendation: string
}

export interface ForecastDataPoint {
    period: string
    spend: number
    confidence: number
    status: 'projected' | 'actual' | 'no-data' | 'over-budget' | 'on-track'
}

export interface DepartmentMetric {
    id: string
    name: string
    spend: number
    budget: number
    utilization: number
    userCount: number
    topModel: string
}

export interface TeamMetrics {
    totalUsers: number
    activeUsers: number
    powerUsers: number
    avgUsagePerUser: number
    topDepartments: DepartmentMetric[]
}

export interface Alert {
    id: string
    type: 'warning' | 'critical' | 'info'
    message: string
    timestamp: string
    isRead: boolean
}

export interface PerformanceMetrics {
    latency: number
    latencyChange: number
    errorRate: number
    errorRateChange: number
    uptime: number
    uptimeChange: number
    providers: ProviderMetric[]
}

export interface DashboardData {
    executiveMetrics: ExecutiveMetrics
    businessInsights: BusinessInsight[]
    performanceMetrics: PerformanceMetrics
    forecastData: ForecastDataPoint[]
    teamMetrics: TeamMetrics
    alerts: Alert[]
    lastUpdated: string
}
