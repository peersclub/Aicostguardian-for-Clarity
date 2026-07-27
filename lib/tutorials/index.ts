// Central index for all tutorials
// Add new tutorials here as they are created

import { Tutorial } from './types'
import { roleManagementTutorial } from './role-management'
import { dashboardTutorial } from './dashboard'
import { aiOptimiseTutorial } from './aioptimise'
import { alertsTutorial } from './alerts'
import { billingTutorial } from './billing'
import { apiKeysTutorial } from './api-keys'
import { departmentsTutorial } from './departments'
import { modelsTutorial } from './models'
import { reportsTutorial } from './reports'
import { teamTutorial } from './team'
import { integrationsTutorial } from './integrations'
import { featureAccessTutorial } from './feature-access'

// Export all tutorials
export const tutorials: Record<string, Tutorial> = {
    'role-management': roleManagementTutorial,
    'dashboard': dashboardTutorial,
    'aioptimise': aiOptimiseTutorial,
    'alerts': alertsTutorial,
    'billing': billingTutorial,
    'api-keys': apiKeysTutorial,
    'departments': departmentsTutorial,
    'models': modelsTutorial,
    'reports': reportsTutorial,
    'team': teamTutorial,
    'integrations': integrationsTutorial,
    'feature-access': featureAccessTutorial,
}

// User Journey Order
export const tutorialOrder = [
    'dashboard',       // Start here
    'role-management', // Basics
    'team',            // People
    'departments',     // Structure
    'billing',         // Setup
    'api-keys',        // Connect
    'aioptimise',      // Usage
    'models',          // Resources
    'alerts',          // Monitoring
    'reports',         // Deep dive
    'feature-access',  // Control
    'integrations',    // Extend
]

// Get tutorial by slug
export function getTutorial(slug: string): Tutorial | null {
    return tutorials[slug] || null
}

// Get all tutorial slugs
export function getAllTutorialSlugs(): string[] {
    return Object.keys(tutorials)
}

// Get ordered tutorials
export function getOrderedTutorials(): Tutorial[] {
    return tutorialOrder.map(slug => tutorials[slug]).filter(Boolean)
}

// Get tutorials by category
export function getTutorialsByCategory(category: string): Tutorial[] {
    return Object.values(tutorials).filter(t => t.category === category)
}

// Search tutorials
export function searchTutorials(query: string): Tutorial[] {
    const lowerQuery = query.toLowerCase()
    return Object.values(tutorials).filter(t =>
        t.title.toLowerCase().includes(lowerQuery) ||
        t.description.toLowerCase().includes(lowerQuery) ||
        t.faqs.some(faq =>
            faq.question.toLowerCase().includes(lowerQuery) ||
            faq.answer.toLowerCase().includes(lowerQuery)
        )
    )
}

// Export types
export * from './types'
