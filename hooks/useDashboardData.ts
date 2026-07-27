import { useQuery } from '@tanstack/react-query'
import { ApiClient } from '@/lib/api-client'
import { DashboardData } from '@/types/dashboard'
import { ApiKeyStatus } from '@/types/api'

export const useDashboardData = () => {
    return useQuery<DashboardData>({
        queryKey: ['dashboardData'],
        queryFn: () => ApiClient.getDashboardData(),
        refetchInterval: 60000, // Refetch every minute
        staleTime: 30000, // Consider data stale after 30 seconds
    })
}

export const useApiKeyStatus = () => {
    return useQuery<ApiKeyStatus>({
        queryKey: ['apiKeyStatus'],
        queryFn: () => ApiClient.getApiKeyStatus(),
        staleTime: 300000, // 5 minutes
    })
}
