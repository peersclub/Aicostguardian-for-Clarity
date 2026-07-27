import { extractTextContent } from '@/lib/services/file-processor.service'

// Mock dependencies
jest.mock('mammoth', () => ({
    extractRawText: jest.fn()
}))

// Mock pdf-parse
jest.mock('pdf-parse', () => {
    return jest.fn()
})

import mammoth from 'mammoth'
const mockMammoth = mammoth as jest.Mocked<typeof mammoth>

describe('File Processor Service', () => {
    beforeEach(() => {
        jest.clearAllMocks()
    })

    describe('extractTextContent', () => {
        it('should extract text from plain text files', async () => {
            const buffer = Buffer.from('Hello World')
            const result = await extractTextContent({
                buffer,
                mimeType: 'text/plain',
                filename: 'test.txt'
            })

            expect(result.textContent).toBe('Hello World')
            expect(result.isProcessed).toBe(true)
            expect(result.wordCount).toBe(2)
        })

        it('should handle images (no extraction but processed)', async () => {
            const buffer = Buffer.from('fake-image-data')
            const result = await extractTextContent({
                buffer,
                mimeType: 'image/jpeg',
                filename: 'test.jpg'
            })

            expect(result.textContent).toBeNull()
            expect(result.isProcessed).toBe(true)
        })

        it('should return error for unsupported types', async () => {
            const buffer = Buffer.from('data')
            const result = await extractTextContent({
                buffer,
                mimeType: 'application/unknown',
                filename: 'test.unknown'
            })

            expect(result.isProcessed).toBe(false)
            expect(result.processingError).toContain('Text extraction not supported')
        })

        it('should extract text from DOCX using mammoth', async () => {
            mockMammoth.extractRawText.mockResolvedValue({
                value: 'Docx Content',
                messages: []
            })

            const buffer = Buffer.from('fake-docx')
            const result = await extractTextContent({
                buffer,
                mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                filename: 'test.docx'
            })

            expect(result.textContent).toBe('Docx Content')
            expect(mockMammoth.extractRawText).toHaveBeenCalled()
        })
    })
})
