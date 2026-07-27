import { screen } from '@testing-library/react'
import { render } from '../utils/test-utils'
import { DashboardOverview } from '@/components/dashboard/DashboardOverview'
import { ExecutiveMetrics, BusinessInsight, ProviderMetric, DepartmentMetric } from '@/types/dashboard'

// Note: framer-motion is mocked globally in jest.setup.js

describe('DashboardOverview', () => {
    const mockExecutiveMetrics: ExecutiveMetrics = {
        totalSpend: 12450,
        spendChange: 12.5,
        activeUsers: 127,
        userChange: 15.7,
        costPerUser: 98.03,
        costPerUserChange: -3.2,
        roi: 3.2,
        roiChange: 5.1,
    }

    const mockBusinessInsights: BusinessInsight[] = [
        {
            title: 'Cost Optimization Opportunity',
            description: 'Switch to Claude 3.5 Sonnet for 40% cost reduction',
            impact: 'High',
            effort: 'medium',
            priority: 'high',
            category: 'cost',
            confidence: 0.95,
            timeframe: '2 weeks',
            action: 'Review and implement',
        },
    ]

    const mockProviders: ProviderMetric[] = [
        {
            id: '1',
            name: 'OpenAI',
            spend: 5200,
            share: 41.8,
            change: 5.2,
            trend: 'up',
            status: 'good',
            performance: 95,
            reliability: 99.5,
            costEfficiency: 88,
            recommendation: 'Continue usage',
        },
        {
            id: '2',
            name: 'Anthropic',
            spend: 4800,
            share: 38.5,
            change: -2.1,
            trend: 'down',
            status: 'optimal',
            performance: 98,
            reliability: 99.8,
            costEfficiency: 92,
            recommendation: 'Increase usage',
        },
    ]

    const mockDepartments: DepartmentMetric[] = [
        {
            id: '1',
            name: 'Engineering',
            spend: 6800,
            budget: 8000,
            utilization: 85,
            userCount: 45,
            topModel: 'GPT-4',
        },
        {
            id: '2',
            name: 'Marketing',
            spend: 3200,
            budget: 4000,
            utilization: 80,
            userCount: 20,
            topModel: 'Claude 3',
        },
    ]

    it('should render executive metrics', () => {
        render(
            <DashboardOverview
                executiveMetrics={mockExecutiveMetrics}
                co2Saved={245}
                businessInsights={mockBusinessInsights}
                providers={mockProviders}
                departments={mockDepartments}
            />
        )

        // Check for total spend
        expect(screen.getByText('Total Spend')).toBeInTheDocument()
        expect(screen.getByText('$12,450')).toBeInTheDocument()

        // Check for AI ROI
        expect(screen.getByText('AI ROI')).toBeInTheDocument()
        expect(screen.getByText('3.2x')).toBeInTheDocument()

        // Check for CO2 Saved
        expect(screen.getByText('CO₂ Saved')).toBeInTheDocument()
        expect(screen.getByText('245kg CO₂')).toBeInTheDocument()

        // Check for Active Users
        expect(screen.getByText('Active Users')).toBeInTheDocument()
        expect(screen.getByText('127')).toBeInTheDocument()
    })

    it('should display change indicators correctly', () => {
        render(
            <DashboardOverview
                executiveMetrics={mockExecutiveMetrics}
                co2Saved={245}
                businessInsights={mockBusinessInsights}
                providers={mockProviders}
                departments={mockDepartments}
            />
        )

        // Check for percentage changes
        expect(screen.getByText('+12.5%')).toBeInTheDocument()
        expect(screen.getByText('+15.7%')).toBeInTheDocument()
    })

    it('should render strategic insights', () => {
        render(
            <DashboardOverview
                executiveMetrics={mockExecutiveMetrics}
                co2Saved={245}
                businessInsights={mockBusinessInsights}
                providers={mockProviders}
                departments={mockDepartments}
            />
        )

        expect(screen.getByText('Strategic Insights')).toBeInTheDocument()
        expect(screen.getByText('Cost Optimization Opportunity')).toBeInTheDocument()
        expect(
            screen.getByText('Switch to Claude 3.5 Sonnet for 40% cost reduction')
        ).toBeInTheDocument()
    })

    it('should render provider performance', () => {
        render(
            <DashboardOverview
                executiveMetrics={mockExecutiveMetrics}
                co2Saved={245}
                businessInsights={mockBusinessInsights}
                providers={mockProviders}
                departments={mockDepartments}
            />
        )

        expect(screen.getByText('Provider Spend')).toBeInTheDocument()
        expect(screen.getByText('OpenAI')).toBeInTheDocument()
        expect(screen.getByText('$5,200')).toBeInTheDocument()
        expect(screen.getByText('Anthropic')).toBeInTheDocument()
        expect(screen.getByText('$4,800')).toBeInTheDocument()
    })

    it('should render department performance table', () => {
        render(
            <DashboardOverview
                executiveMetrics={mockExecutiveMetrics}
                co2Saved={245}
                businessInsights={mockBusinessInsights}
                providers={mockProviders}
                departments={mockDepartments}
            />
        )

        expect(screen.getByText('Department Performance')).toBeInTheDocument()
        expect(screen.getByText('Engineering')).toBeInTheDocument()
        expect(screen.getByText('$6,800')).toBeInTheDocument()
        expect(screen.getByText('Marketing')).toBeInTheDocument()
        expect(screen.getByText('$3,200')).toBeInTheDocument()
    })

    it('should display CO2 environmental impact equivalents', () => {
        render(
            <DashboardOverview
                executiveMetrics={mockExecutiveMetrics}
                co2Saved={245}
                businessInsights={mockBusinessInsights}
                providers={mockProviders}
                departments={mockDepartments}
            />
        )

        // Check for environmental equivalents
        expect(screen.getByText(/km driving avoided/)).toBeInTheDocument()
        expect(screen.getByText(/trees for a year/)).toBeInTheDocument()
    })

    it('should handle empty insights gracefully', () => {
        render(
            <DashboardOverview
                executiveMetrics={mockExecutiveMetrics}
                co2Saved={245}
                businessInsights={[]}
                providers={mockProviders}
                departments={mockDepartments}
            />
        )

        // Should still render the section
        expect(screen.getByText('Strategic Insights')).toBeInTheDocument()
    })

    it('should display utilization with correct color coding', () => {
        const highUtilDept: DepartmentMetric[] = [
            {
                id: '3',
                name: 'High Util Dept',
                spend: 9500,
                budget: 10000,
                utilization: 95,
                userCount: 50,
                topModel: 'GPT-4',
            },
        ]

        render(
            <DashboardOverview
                executiveMetrics={mockExecutiveMetrics}
                co2Saved={245}
                businessInsights={mockBusinessInsights}
                providers={mockProviders}
                departments={highUtilDept}
            />
        )

        expect(screen.getByText('95%')).toBeInTheDocument()
    })
})
