import { DashboardData } from '@/types/dashboard'
import { ApiKeyStatus, ApiResponse } from '@/types/api'

export class ApiClient {
    private static async fetch<T>(endpoint: string, options?: RequestInit): Promise<T> {
        const response = await fetch(endpoint, options)

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}))
            throw new Error(errorData.error || `API request failed with status ${response.status}`)
        }

        return response.json()
    }

    static async getDashboardData(): Promise<DashboardData> {
        return this.fetch<DashboardData>('/api/dashboard/metrics')
    }

    static async getApiKeyStatus(): Promise<ApiKeyStatus> {
        return this.fetch<ApiKeyStatus>('/api/keys/status')
    }
}
