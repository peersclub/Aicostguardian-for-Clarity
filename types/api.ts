export interface ApiResponse<T> {
    data?: T
    error?: string
    status: number
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
    pagination: {
        page: number
        limit: number
        total: number
        totalPages: number
    }
}

export interface SyncResponse {
    success: boolean
    message: string
    timestamp: string
}

export interface ApiKeyStatus {
    hasKeys: boolean
    providers: string[]
    missing: string[]
}
