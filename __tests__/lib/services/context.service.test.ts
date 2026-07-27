import { mockPrisma } from '../../api/__mocks__/prisma'

jest.mock('@/lib/prisma', () => ({
    prisma: mockPrisma,
}))

import { contextService } from '@/lib/services/context.service'

describe('contextService', () => {
    beforeEach(() => {
        jest.clearAllMocks()
    })

    describe('generateContextMarkdown', () => {
        const mockThreadId = 'thread-1'
        const mockDate = new Date('2024-01-01T12:00:00Z')

        it('should generate markdown for a thread with messages', async () => {
            mockPrisma.aIThread.findUnique.mockResolvedValue({
                id: mockThreadId,
                title: 'Test Thread',
                createdAt: mockDate,
                messages: [
                    {
                        role: 'user',
                        content: 'Hello AI',
                        createdAt: mockDate,
                        user: { name: 'Test User' }
                    },
                    {
                        role: 'assistant',
                        content: 'Hello Human',
                        createdAt: mockDate,
                        model: 'gpt-4',
                        provider: 'openai'
                    }
                ]
            } as any)

            const markdown = await contextService.generateContextMarkdown(mockThreadId)

            expect(markdown).toContain('# Test Thread')
            expect(markdown).toContain('**Thread ID:** thread-1')
            expect(markdown).toContain('**Messages:** 2')
            expect(markdown).toContain('## USER (Test User)')
            expect(markdown).toContain('Hello AI')
            expect(markdown).toContain('## ASSISTANT')
            expect(markdown).toContain('Hello Human')
            expect(markdown).toContain('*Model: gpt-4 (openai)*')
        })

        it('should throw error if thread not found', async () => {
            mockPrisma.aIThread.findUnique.mockResolvedValue(null)

            await expect(contextService.generateContextMarkdown('missing-id'))
                .rejects.toThrow('Thread not found')
        })

        it('should handle anonymous users', async () => {
            mockPrisma.aIThread.findUnique.mockResolvedValue({
                id: mockThreadId,
                title: 'Test Thread',
                createdAt: mockDate,
                messages: [
                    {
                        role: 'user',
                        content: 'Hello',
                        createdAt: mockDate,
                        user: { email: 'anon@example.com' } // No name
                    }
                ]
            } as any)

            const markdown = await contextService.generateContextMarkdown(mockThreadId)
            expect(markdown).toContain('## USER (anon@example.com)')
        })
    })

    describe('updateContextMarkdown', () => {
        const mockThreadId = 'thread-1'
        const mockMarkdown = '# Updated Context'

        it('should update context if it exists', async () => {
            mockPrisma.threadContext.findUnique.mockResolvedValue({ threadId: mockThreadId } as any)

            await contextService.updateContextMarkdown(mockThreadId, mockMarkdown)

            expect(mockPrisma.threadContext.update).toHaveBeenCalledWith({
                where: { threadId: mockThreadId },
                data: { contextMarkdown: mockMarkdown }
            })
        })

        it('should return null if context does not exist', async () => {
            mockPrisma.threadContext.findUnique.mockResolvedValue(null)

            const result = await contextService.updateContextMarkdown(mockThreadId, mockMarkdown)

            expect(result).toBeNull()
            expect(mockPrisma.threadContext.update).not.toHaveBeenCalled()
        })
    })
})
