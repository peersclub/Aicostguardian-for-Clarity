'use client'

import { useState, useCallback, useRef } from 'react'
import { toast } from 'sonner'
import type { Attachment } from '../types'

interface UseFileUploadOptions {
    threadId?: string
    setAttachments: React.Dispatch<React.SetStateAction<Attachment[]>>
}

interface UseFileUploadReturn {
    isDragging: boolean
    uploadProgress: { [key: string]: number }
    handleFileUpload: (files: File[]) => Promise<void>
    removeAttachment: (id: string) => void
    cancelUpload: (id: string) => void
    handleDragOver: (e: React.DragEvent) => void
    handleDragLeave: (e: React.DragEvent) => void
    handleDrop: (e: React.DragEvent) => void
}

export function useFileUpload({ threadId, setAttachments }: UseFileUploadOptions): UseFileUploadReturn {
    const [isDragging, setIsDragging] = useState(false)
    const [uploadProgress, setUploadProgress] = useState<{ [key: string]: number }>({})
    // Track active XHR objects for cancellation
    const activeUploads = useRef<Map<string, XMLHttpRequest>>(new Map())

    const handleFileUpload = useCallback(async (files: File[]) => {
        if (!threadId) {
            toast.error('Please select or create a thread first')
            return
        }

        // Prepare all uploads
        const uploads = files.map(file => {
            const tempId = `temp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
            return {
                file,
                tempId,
                attachment: {
                    id: tempId,
                    type: file.type.startsWith('image/') ? 'image' :
                        file.type.includes('code') || file.name.endsWith('.js') ||
                            file.name.endsWith('.ts') || file.name.endsWith('.py') ? 'code' : 'file',
                    name: file.name,
                    size: file.size,
                    url: URL.createObjectURL(file), // Local preview
                    uploadProgress: 0,
                    mimeType: file.type
                } as Attachment
            }
        })

        // 1. Optimistic UI Update: Add all files at once
        setAttachments(prev => [...prev, ...uploads.map(u => u.attachment)])

        // Initialize progress map
        const initialProgress = uploads.reduce((acc, u) => ({ ...acc, [u.tempId]: 0 }), {})
        setUploadProgress(prev => ({ ...prev, ...initialProgress }))

        // 2. Parallel Processing with Promise.all
        // Process max 5 concurrently if we had a huge list, but for now Promise.all is fine for typ user volume
        const uploadPromises = uploads.map(async ({ file, tempId }) => {
            try {
                // Create FormData for upload
                const formData = new FormData()
                formData.append('file', file)
                formData.append('threadId', threadId)

                // Use XMLHttpRequest for real progress tracking
                const data = await new Promise<any>((resolve, reject) => {
                    const xhr = new XMLHttpRequest()

                    // Track XHR for cancellation
                    activeUploads.current.set(tempId, xhr)

                    // Real upload progress
                    xhr.upload.onprogress = (e) => {
                        if (e.lengthComputable) {
                            const percent = Math.round((e.loaded / e.total) * 100)
                            // Use functional updates for thread safety
                            setUploadProgress(prev => ({ ...prev, [tempId]: percent }))
                        }
                    }

                    xhr.onload = () => {
                        activeUploads.current.delete(tempId)
                        if (xhr.status >= 200 && xhr.status < 300) {
                            try {
                                resolve(JSON.parse(xhr.responseText))
                            } catch {
                                reject(new Error('Invalid response'))
                            }
                        } else {
                            try {
                                const errorData = JSON.parse(xhr.responseText)
                                reject(new Error(errorData.error || 'Upload failed'))
                            } catch {
                                reject(new Error(`Upload failed: ${xhr.status}`))
                            }
                        }
                    }

                    xhr.onerror = () => {
                        activeUploads.current.delete(tempId)
                        reject(new Error('Network error'))
                    }
                    xhr.onabort = () => {
                        activeUploads.current.delete(tempId)
                        reject(new Error('Upload cancelled'))
                    }

                    xhr.open('POST', '/api/aioptimise/upload')
                    xhr.send(formData)
                })

                // Success! Updating this specific attachment
                setAttachments(prev => prev.map(att =>
                    att.id === tempId ? {
                        ...att,
                        id: data.attachment.id, // Swap temp ID for real one
                        url: data.attachment.url,
                        uploadProgress: 100,
                        isProcessed: data.attachment.isProcessed,
                        hasTextContent: data.attachment.hasTextContent,
                    } : att
                ))

                // Cleanup progress
                setUploadProgress(prev => {
                    const next = { ...prev }
                    delete next[tempId]
                    return { ...next, [data.attachment.id]: 100 }
                })

                return { success: true, file }

            } catch (error: any) {
                console.error(`Upload error for ${file.name}:`, error)
                toast.error(`Failed to upload ${file.name}: ${error.message}`)

                // Mark as error instead of removing immediately?
                // For now, removing as per original logic to keep list clean, 
                // but ideally we'd show an error state. 
                // Let's remove for consistency with previous behavior, 
                // but user can just re-drag.
                setAttachments(prev => prev.filter(att => att.id !== tempId))
                setUploadProgress(prev => {
                    const { [tempId]: removed, ...rest } = prev
                    return rest
                })

                return { success: false, file, error }
            }
        })

        // Wait for all to finish
        const results = await Promise.all(uploadPromises)
        const successCount = results.filter(r => r.success).length

        if (successCount > 0) {
            // Optional: toast summary
            // toast.success(`${successCount} file(s) uploaded`)
        }
    }, [threadId, setAttachments])

    const removeAttachment = useCallback((id: string) => {
        // Abort upload if active
        const xhr = activeUploads.current.get(id)
        if (xhr) {
            xhr.abort()
            activeUploads.current.delete(id)
        }

        setAttachments(prev => prev.filter(att => att.id !== id))
        setUploadProgress(prev => {
            const { [id]: removed, ...rest } = prev
            return rest
        })
    }, [setAttachments])

    // Cancel an in-progress upload
    const cancelUpload = useCallback((id: string) => {
        const xhr = activeUploads.current.get(id)
        if (xhr) {
            xhr.abort()
            toast.info('Upload cancelled')
        }
        // Also remove from UI
        setAttachments(prev => prev.filter(att => att.id !== id))
        setUploadProgress(prev => {
            const { [id]: removed, ...rest } = prev
            return rest
        })
    }, [setAttachments])

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault()
        setIsDragging(true)
    }, [])

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault()
        setIsDragging(false)
    }, [])

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault()
        setIsDragging(false)
        const files = Array.from(e.dataTransfer.files)
        handleFileUpload(files)
    }, [handleFileUpload])

    return {
        isDragging,
        uploadProgress,
        handleFileUpload,
        removeAttachment,
        cancelUpload,
        handleDragOver,
        handleDragLeave,
        handleDrop
    }
}
