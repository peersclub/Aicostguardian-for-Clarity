import { cn } from '@/lib/utils'

describe('Utils Library', () => {
    describe('cn (className utility)', () => {
        it('should merge class names', () => {
            const result = cn('p-4', 'bg-gray-900')
            expect(result).toContain('p-4')
            expect(result).toContain('bg-gray-900')
        })

        it('should handle conditional classes', () => {
            const isActive = true
            const result = cn('base-class', isActive && 'active-class')

            expect(result).toContain('base-class')
            expect(result).toContain('active-class')
        })

        it('should handle false conditional', () => {
            const isActive = false
            const result = cn('base-class', isActive && 'active-class')

            expect(result).toContain('base-class')
            expect(result).not.toContain('active-class')
        })

        it('should handle Tailwind conflicts correctly', () => {
            // tailwind-merge should keep the last conflicting class
            const result = cn('p-4', 'p-8')

            expect(result).toContain('p-8')
            expect(result).not.toContain('p-4')
        })

        it('should handle arrays of classes', () => {
            const result = cn(['p-4', 'bg-gray-900'], 'text-white')

            expect(result).toContain('p-4')
            expect(result).toContain('bg-gray-900')
            expect(result).toContain('text-white')
        })

        it('should handle empty inputs', () => {
            const result = cn()

            expect(result).toBe('')
        })

        it('should filter undefined and null values', () => {
            const result = cn('p-4', undefined, null, 'bg-gray-900')

            expect(result).toContain('p-4')
            expect(result).toContain('bg-gray-900')
            expect(result).not.toContain('undefined')
            expect(result).not.toContain('null')
        })
    })
})
