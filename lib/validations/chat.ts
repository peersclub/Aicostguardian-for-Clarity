/**
 * Zod Validation Schemas for API Input
 * 
 * Ensures all API inputs are properly validated before processing.
 * Returns clear error messages for invalid inputs.
 */

import { z } from 'zod'

// Common reusable schemas
const uuidSchema = z.string().regex(
    /^[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}$/i,
    'Invalid ID format'
).or(z.string().cuid())

// Chat request validation
export const chatRequestSchema = z.object({
    message: z.string()
        .min(1, 'Message cannot be empty')
        .max(100000, 'Message too long (max 100,000 characters)'),
    mode: z.enum(['chat', 'code', 'creative', 'cost', 'quality', 'speed', 'balanced'])
        .optional()
        .default('chat'),
    threadId: z.string().min(1, 'Thread ID is required'),
    attachmentIds: z.array(z.string()).optional().default([]),
    modelOverride: z.object({
        provider: z.string(),
        model: z.string(),
        displayName: z.string().optional(),
    }).optional(),
    projectId: z.string().optional(),
    autoOptimize: z.boolean().optional().default(true),
})

export type ChatRequest = z.infer<typeof chatRequestSchema>

// Thread creation validation
export const createThreadSchema = z.object({
    title: z.string()
        .min(1, 'Title is required')
        .max(200, 'Title too long (max 200 characters)'),
    description: z.string().max(1000).optional(),
    type: z.enum(['GENERAL', 'PROJECT', 'RESEARCH', 'CODING', 'WRITING']).optional(),
    projectId: z.string().optional(),
})

export type CreateThreadRequest = z.infer<typeof createThreadSchema>

// File upload validation
export const uploadFileSchema = z.object({
    threadId: z.string().min(1, 'Thread ID is required'),
})

export type UploadFileRequest = z.infer<typeof uploadFileSchema>

// Message update validation
export const updateMessageSchema = z.object({
    content: z.string()
        .min(1, 'Content cannot be empty')
        .max(100000, 'Content too long'),
})

export type UpdateMessageRequest = z.infer<typeof updateMessageSchema>

/**
 * Validate request body and return typed result or error
 */
export function validateRequest<T>(
    schema: z.ZodSchema<T>,
    data: unknown
): { success: true; data: T } | { success: false; error: string } {
    const result = schema.safeParse(data)

    if (result.success) {
        return { success: true, data: result.data }
    }

    // Format Zod errors into a readable message
    const errors = result.error.errors.map(e => {
        const path = e.path.join('.')
        return path ? `${path}: ${e.message}` : e.message
    }).join('; ')

    return { success: false, error: errors }
}
