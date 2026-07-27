export const getPriorityColor = (priority: string) => {
    switch (priority) {
        case 'urgent': return 'text-red-400 bg-red-500/20 border-red-500/30'
        case 'high': return 'text-orange-400 bg-orange-500/20 border-orange-500/30'
        case 'medium': return 'text-yellow-400 bg-yellow-500/20 border-yellow-500/30'
        default: return 'text-blue-400 bg-blue-500/20 border-blue-500/30'
    }
}

export const getStatusColor = (status: string) => {
    switch (status) {
        case 'optimal': case 'excellent': return 'text-green-400 bg-green-500/20 border-green-500/30'
        case 'good': case 'on-track': return 'text-blue-400 bg-blue-500/20 border-blue-500/30'
        case 'review': case 'over-budget': return 'text-yellow-400 bg-yellow-500/20 border-yellow-500/30'
        case 'urgent': return 'text-red-400 bg-red-500/20 border-red-500/30'
        default: return 'text-gray-400 bg-gray-500/20 border-gray-500/30'
    }
}
