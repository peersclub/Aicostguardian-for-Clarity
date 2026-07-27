/**
 * Lightweight file utility functions
 * Decoupled from heavy processing libraries like pdf-parse/mammoth
 */

// Attachment type as string union (matches Prisma enum)
export type AIAttachmentType = 'IMAGE' | 'DOCUMENT' | 'AUDIO' | 'VIDEO' | 'CODE' | 'OTHER';

/**
 * Determines the AIAttachmentType based on mimeType
 */
export function getAttachmentType(mimeType: string): AIAttachmentType {
    if (mimeType.startsWith('image/')) return 'IMAGE';
    if (mimeType.startsWith('audio/')) return 'AUDIO';
    if (mimeType.startsWith('video/')) return 'VIDEO';
    if (
        mimeType === 'application/pdf' ||
        mimeType === 'application/msword' ||
        mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
        mimeType === 'text/plain' ||
        mimeType === 'text/markdown' ||
        mimeType === 'text/csv' ||
        mimeType === 'application/json'
    ) {
        return 'DOCUMENT';
    }
    if (
        mimeType === 'text/javascript' ||
        mimeType === 'text/typescript' ||
        mimeType === 'text/x-python' ||
        mimeType === 'text/x-java-source' ||
        mimeType === 'text/html' ||
        mimeType === 'text/css' ||
        mimeType.includes('code') ||
        mimeType.includes('script')
    ) {
        return 'CODE';
    }
    return 'OTHER';
}

/**
 * Calculate file size in human-readable format
 */
export function formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}
