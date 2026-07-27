// Mock Service Layer for API Route Tests
/// <reference types="jest" />

// Mock Cache Service
export const mockCacheService = {
    get: jest.fn(),
    set: jest.fn(),
    keys: {
        dashboard: (userId: string, params: string) => `dashboard:${userId}:${params}`,
    },
    getStats: jest.fn().mockReturnValue({
        hitRate: 75.5,
        hits: 150,
        misses: 50,
    }),
}

// Mock Executive Metrics Service
export const mockExecutiveMetricsService = {
    calculateMetrics: jest.fn().mockResolvedValue({
        efficiency: 85,
        riskScore: 25,
        forecastAccuracy: 78,
        complianceScore: 92,
    }),
}

// Mock Predictive Analytics Service
export const mockPredictiveAnalyticsService = {
    generateCostForecast: jest.fn().mockResolvedValue([
        { date: '2024-01-16', predictedCost: 95.5, confidence: 0.85 },
        { date: '2024-01-17', predictedCost: 98.2, confidence: 0.83 },
        { date: '2024-01-18', predictedCost: 102.1, confidence: 0.81 },
    ]),
    detectPatterns: jest.fn().mockResolvedValue([
        {
            type: 'spike',
            description: 'Unusual cost spike detected on Jan 15',
            impact: '$50 increase',
            recommendation: 'Review usage patterns',
            confidence: 0.78,
        },
    ]),
    generateOptimizationRecommendations: jest.fn().mockResolvedValue([
        {
            recommendation: 'Switch to cheaper model for simple queries',
            savingsPotential: 125.50,
            confidence: 0.82,
        },
    ]),
}

// Mock Background Analytics Service
export const mockBackgroundAnalyticsService = {
    getPrecomputedAnalytics: jest.fn().mockResolvedValue({
        calculatedMetrics: {
            efficiency: 85,
            riskScore: 25,
            forecastAccuracy: 78,
            complianceScore: 92,
            savingsOpportunity: 150,
        },
        performanceMetrics: {
            responseTime: 250,
            availability: 99.9,
            errorRate: 0.1,
            throughput: 100,
        },
        forecasts: [
            { date: '2024-01-16', predictedCost: 95.5, confidence: 85 },
            { date: '2024-01-17', predictedCost: 98.2, confidence: 83 },
        ],
        patterns: [
            {
                type: 'spike',
                description: 'Cost spike detected',
                impact: 'High',
                confidence: 78,
            },
        ],
        optimizations: [
            {
                recommendation: 'Optimize model usage',
                savingsPotential: 125.50,
                confidence: 0.82,
            },
        ],
    }),
    triggerRefresh: jest.fn().mockResolvedValue(undefined),
}

// Reset all service mocks
export const resetServiceMocks = () => {
    mockCacheService.get.mockReset()
    mockCacheService.set.mockReset()
    mockExecutiveMetricsService.calculateMetrics.mockReset()
    mockPredictiveAnalyticsService.generateCostForecast.mockReset()
    mockPredictiveAnalyticsService.detectPatterns.mockReset()
    mockPredictiveAnalyticsService.generateOptimizationRecommendations.mockReset()
    mockBackgroundAnalyticsService.getPrecomputedAnalytics.mockReset()
    mockBackgroundAnalyticsService.triggerRefresh.mockReset()
}
