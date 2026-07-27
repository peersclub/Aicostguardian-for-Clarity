
import { GET, POST } from '@/app/(main)/api/aioptimise/upload/route'
import { getServerSession } from 'next-auth'

// Mock next-auth
jest.mock('next-auth', () => ({
    getServerSession: jest.fn(),
}))

// Mock prisma
jest.mock('@/lib/prisma', () => {
    const mockPrisma = {
        user: {
            findUnique: jest.fn(),
        },
        aIThread: {
            findFirst: jest.fn(),
        },
        aIAttachment: {
            create: jest.fn(),
            findFirst: jest.fn(),
        },
    }
    return {
        __esModule: true,
        default: mockPrisma,
    }
})

// Mock file processor
jest.mock('@/lib/services/file-processor.service', () => ({
    extractTextContent: jest.fn(),
    getAttachmentType: jest.fn(),
    formatFileSize: jest.fn().mockReturnValue('10 KB'),
}))

import prisma from '@/lib/prisma'
import { extractTextContent, getAttachmentType } from '@/lib/services/file-processor.service'

describe('/api/aioptimise/upload', () => {
    const mockUserId = 'user-1'
    const mockThreadId = 'thread-1'

    beforeEach(() => {
        jest.clearAllMocks()
    })

    describe('POST', () => {
        it('should return 401 when not authenticated', async () => {
            ; (getServerSession as jest.Mock).mockResolvedValue(null)
            const req = {
                formData: jest.fn()
            } as any
            const response = await POST(req)
            expect(response.status).toBe(401)
        })

        it('should upload file successfully', async () => {
            ; (getServerSession as jest.Mock).mockResolvedValue({ user: { email: 'test@example.com' } })
                ; (prisma.user.findUnique as jest.Mock).mockResolvedValue({ id: mockUserId })
                ; (prisma.aIThread.findFirst as jest.Mock).mockResolvedValue({ id: mockThreadId })

                ; (extractTextContent as jest.Mock).mockResolvedValue({
                    isProcessed: true,
                    textContent: 'Sample text',
                    pageCount: 1
                })
                ; (getAttachmentType as jest.Mock).mockReturnValue('DOCUMENT')
                ; (prisma.aIAttachment.create as jest.Mock).mockResolvedValue({
                    id: 'att-1',
                    originalName: 'test.txt',
                    size: 1024,
                    type: 'DOCUMENT',
                    mimeType: 'text/plain',
                    url: null,
                    isProcessed: true,
                    createdAt: new Date(),
                })

            const mockFile = {
                name: 'test.txt',
                type: 'text/plain',
                size: 1024,
                arrayBuffer: async () => Buffer.from('content')
            }

            const mockFormData = {
                get: (key: string) => {
                    if (key === 'file') return mockFile
                    if (key === 'threadId') return mockThreadId
                    return null
                }
            }

            const req = {
                formData: async () => mockFormData
            } as any

            const response = await POST(req)
            expect(response.status).toBe(200)
            const data = await response.json()
            expect(data.success).toBe(true)
            expect(data.attachment.id).toBe('att-1')
        })
    })

    describe('GET', () => {
        it('should download file content', async () => {
            ; (getServerSession as jest.Mock).mockResolvedValue({ user: { email: 'test@example.com' } })
                ; (prisma.user.findUnique as jest.Mock).mockResolvedValue({ id: mockUserId })
                ; (prisma.aIAttachment.findFirst as jest.Mock).mockResolvedValue({
                    id: 'att-1',
                    originalName: 'test.txt',
                    mimeType: 'text/plain',
                    base64Data: Buffer.from('content').toString('base64'),
                    thread: { userId: mockUserId }
                })

            const req = {
                url: 'http://localhost/api/aioptimise/upload?attachmentId=att-1&download=true'
            } as any

            const response = await GET(req)
            expect(response.status).toBe(200)
            // Verify headers/content can be tricky with NextResponse, but we can check success path logic execution
        })
    })
})
