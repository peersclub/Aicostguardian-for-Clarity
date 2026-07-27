/**
 * File Processor Service
 * 
 * Extracts text content from uploaded files for AI processing.
 * Supports: PDF, DOCX, TXT, MD, and common text files.
 */

// Using require for CommonJS compatibility
// const pdfParse = require('pdf-parse'); // Moved to lazy load
import mammoth from 'mammoth';

import { getAttachmentType, AIAttachmentType, formatFileSize } from '@/lib/utils/files';
export { getAttachmentType, formatFileSize };
export type { AIAttachmentType };

export interface FileProcessingResult {
    textContent: string | null;
    pageCount?: number;
    wordCount?: number;
    isProcessed: boolean;
    processingError?: string;
}

export interface FileInput {
    buffer: Buffer;
    mimeType: string;
    filename: string;
}

/**
 * Extracts text content from a file buffer based on its mimeType
 */
export async function extractTextContent(file: FileInput): Promise<FileProcessingResult> {
    const { buffer, mimeType, filename } = file;

    try {
        // PDF files
        if (mimeType === 'application/pdf') {
            return await extractFromPdf(buffer);
        }

        // Word documents
        if (
            mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
            mimeType === 'application/msword'
        ) {
            return await extractFromDocx(buffer);
        }

        // Plain text, markdown, code files
        if (
            mimeType.startsWith('text/') ||
            mimeType === 'application/json' ||
            mimeType === 'application/xml' ||
            mimeType === 'application/javascript'
        ) {
            const textContent = buffer.toString('utf-8');
            return {
                textContent,
                wordCount: textContent.split(/\s+/).length,
                isProcessed: true,
            };
        }

        // Images - can't extract text, but mark as processed for vision models
        if (mimeType.startsWith('image/')) {
            return {
                textContent: null,
                isProcessed: true,
                // Note: Image content is handled separately via base64 for vision models
            };
        }

        // Unsupported file type
        return {
            textContent: null,
            isProcessed: false,
            processingError: `Text extraction not supported for file type: ${mimeType}`,
        };

    } catch (error: any) {
        console.error(`[FileProcessor] Error processing ${filename}:`, error);
        return {
            textContent: null,
            isProcessed: false,
            processingError: error.message || 'Unknown error during file processing',
        };
    }
}

// Polyfill DOMMatrix for serverless environments (Vercel) where it's missing
// pdf-parse uses pdfjs which requires DOMMatrix
if (typeof globalThis !== 'undefined' && typeof (globalThis as any).DOMMatrix === 'undefined') {
    // Simple DOMMatrix stub that provides the interface pdf-parse needs
    (globalThis as any).DOMMatrix = class DOMMatrix {
        a = 1; b = 0; c = 0; d = 1; e = 0; f = 0;
        m11 = 1; m12 = 0; m13 = 0; m14 = 0;
        m21 = 0; m22 = 1; m23 = 0; m24 = 0;
        m31 = 0; m32 = 0; m33 = 1; m34 = 0;
        m41 = 0; m42 = 0; m43 = 0; m44 = 1;
        is2D = true;
        isIdentity = true;

        constructor(init?: string | number[]) {
            if (Array.isArray(init) && init.length >= 6) {
                [this.a, this.b, this.c, this.d, this.e, this.f] = init;
                this.m11 = this.a; this.m12 = this.b;
                this.m21 = this.c; this.m22 = this.d;
                this.m41 = this.e; this.m42 = this.f;
            }
        }

        multiply() { return this; }
        inverse() { return this; }
        translate() { return this; }
        scale() { return this; }
        rotate() { return this; }
        transformPoint(point: any) { return point; }
    };
    console.log('[FileProcessor] DOMMatrix polyfill applied for serverless environment');
}

/**
 * Extract text from PDF files
 * Updated for pdf-parse v2 API
 */
async function extractFromPdf(buffer: Buffer): Promise<FileProcessingResult> {
    try {
        // pdf-parse v2 uses a class-based API
        const { PDFParse } = require('pdf-parse');
        // Convert Buffer to Uint8Array for pdf-parse v2/pdfjs-dist
        const uint8Array = new Uint8Array(buffer);
        const parser = new PDFParse(uint8Array);
        const result = await parser.getText();

        return {
            textContent: result.text,
            pageCount: result.numpages || result.numPages,
            wordCount: result.text.split(/\s+/).length,
            isProcessed: true,
        };
    } catch (error: any) {
        console.error('[FileProcessor] PDF extraction error:', error);
        return {
            textContent: null,
            isProcessed: false,
            processingError: `PDF extraction failed: ${error.message}`,
        };
    }
}

/**
 * Extract text from DOCX files
 */
async function extractFromDocx(buffer: Buffer): Promise<FileProcessingResult> {
    try {
        const result = await mammoth.extractRawText({ buffer });
        const textContent = result.value;

        return {
            textContent,
            wordCount: textContent.split(/\s+/).length,
            isProcessed: true,
        };
    } catch (error: any) {
        console.error('[FileProcessor] DOCX extraction error:', error);
        return {
            textContent: null,
            isProcessed: false,
            processingError: `DOCX extraction failed: ${error.message}`,
        };
    }
}

/**
 * Format file content for inclusion in AI prompt
 */
export function formatFileContentForPrompt(
    filename: string,
    textContent: string,
    maxLength: number = 50000
): string {
    // Truncate if too long
    const truncatedContent = textContent.length > maxLength
        ? textContent.substring(0, maxLength) + '\n\n[Content truncated due to length...]'
        : textContent;

    return `\n\n---\n📎 Attached File: ${filename}\n---\n${truncatedContent}\n---\n`;
}

/**
 * Format multiple files for AI prompt
 */
export function formatMultipleFilesForPrompt(
    files: { filename: string; textContent: string | null }[],
    maxTotalLength: number = 100000
): string {
    const fileContents: string[] = [];
    let currentLength = 0;
    const perFileMax = Math.floor(maxTotalLength / files.length);

    for (const file of files) {
        if (!file.textContent) continue;

        const formatted = formatFileContentForPrompt(file.filename, file.textContent, perFileMax);
        if (currentLength + formatted.length > maxTotalLength) {
            fileContents.push(`\n\n[Additional files truncated due to total length limit...]`);
            break;
        }
        fileContents.push(formatted);
        currentLength += formatted.length;
    }

    if (fileContents.length === 0) {
        return '';
    }

    return `\n\nThe user has attached the following files to this message:${fileContents.join('')}`;
}
