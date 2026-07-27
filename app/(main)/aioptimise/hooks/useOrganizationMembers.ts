'use client'

import { useState, useCallback, useEffect } from 'react'

interface OrganizationMember {
    id: string
    name?: string
    email: string
    image?: string
    role?: string
    department?: string
    jobTitle?: string
}

interface ThreadCollaborator {
    id: string
    email: string
    name?: string
    image?: string
    role: string
    joinedAt?: string
    isOwner?: boolean
    isOnline?: boolean
}

interface UseOrganizationMembersOptions {
    autoLoad?: boolean
}

/**
 * Hook for managing organization members and thread collaborators
 * 
 * Handles:
 * - Loading organization members for sharing/inviting
 * - Loading thread-specific collaborators
 * - Member search/filtering
 */
export function useOrganizationMembers({ autoLoad = true }: UseOrganizationMembersOptions = {}) {
    const [organizationMembers, setOrganizationMembers] = useState<OrganizationMember[]>([])
    const [threadCollaborators, setThreadCollaborators] = useState<ThreadCollaborator[]>([])
    const [loadingOrgMembers, setLoadingOrgMembers] = useState(false)
    const [loadingCollaborators, setLoadingCollaborators] = useState(false)

    const loadOrganizationMembers = useCallback(async () => {
        if (loadingOrgMembers) return // Already loading

        setLoadingOrgMembers(true)
        try {
            const response = await fetch('/api/organization/members')
            if (response.ok) {
                const data = await response.json()
                setOrganizationMembers(data.members || [])
            } else {
                console.error('Failed to load organization members')
            }
        } catch (error) {
            console.error('Error loading organization members:', error)
        } finally {
            setLoadingOrgMembers(false)
        }
    }, [loadingOrgMembers])

    const loadThreadCollaborators = useCallback(async (threadId: string) => {
        setLoadingCollaborators(true)
        try {
            const response = await fetch(`/api/aioptimise/threads/${threadId}/collaborators`)
            if (response.ok) {
                const data = await response.json()
                // Flatten the nested user data structure to match interface
                const flattenedCollaborators = (data.collaborators || []).map((collab: any) => ({
                    id: collab.id,
                    email: collab.user?.email || '',
                    name: collab.user?.name || '',
                    image: collab.user?.image || '',
                    role: collab.role,
                    joinedAt: collab.joinedAt,
                    isOwner: collab.isOwner,
                    isOnline: collab.isOnline,
                }))
                setThreadCollaborators(flattenedCollaborators)
                return flattenedCollaborators
            }
        } catch (error) {
            console.error('Error loading thread collaborators:', error)
        } finally {
            setLoadingCollaborators(false)
        }
        return []
    }, [])

    const searchMembers = useCallback((query: string): OrganizationMember[] => {
        if (!query.trim()) return organizationMembers

        const lowerQuery = query.toLowerCase()
        return organizationMembers.filter(member =>
            member.name?.toLowerCase().includes(lowerQuery) ||
            member.email.toLowerCase().includes(lowerQuery) ||
            member.department?.toLowerCase().includes(lowerQuery) ||
            member.jobTitle?.toLowerCase().includes(lowerQuery)
        )
    }, [organizationMembers])

    const getAvailableMembers = useCallback((excludeIds: string[] = []): OrganizationMember[] => {
        return organizationMembers.filter(member => !excludeIds.includes(member.id))
    }, [organizationMembers])

    // Auto-load organization members on mount
    useEffect(() => {
        if (autoLoad && organizationMembers.length === 0) {
            loadOrganizationMembers()
        }
    }, [autoLoad]) // Intentionally not including loadOrganizationMembers to prevent loops

    return {
        // State
        organizationMembers,
        threadCollaborators,
        loadingOrgMembers,
        loadingCollaborators,

        // Actions
        loadOrganizationMembers,
        loadThreadCollaborators,
        setThreadCollaborators,

        // Helpers
        searchMembers,
        getAvailableMembers,
    }
}
