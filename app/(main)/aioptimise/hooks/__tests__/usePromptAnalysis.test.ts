/**
 * @jest-environment jsdom
 */
import { renderHook, act, waitFor } from '@testing-library/react'
import { usePromptAnalysis } from '../usePromptAnalysis'

// Mock fetch globally
const mockFetch = jest.fn()
global.fetch = mockFetch

describe('usePromptAnalysis', () => {
    const mockAnalysis = {
        complexity: 'moderate' as const,
        type: 'question' as const,
        estimatedTokens: 150,
        suggestedModel: 'gpt-4o',
        confidence: 0.85,
        features: ['context-aware', 'multi-step'],
    }

    beforeEach(() => {
        jest.clearAllMocks()
        // Return a real Response (fresh per call — bodies are single-use):
        // MSW's passthrough normalizes what the mock returns, so plain
        // {ok, json} objects get mangled on the way back to the hook.
        mockFetch.mockImplementation(() =>
            Promise.resolve(
                new Response(JSON.stringify(mockAnalysis), {
                    status: 200,
                    headers: { 'Content-Type': 'application/json' },
                })
            )
        )
    })

    const renderUsePromptAnalysis = () => {
        return renderHook(() => usePromptAnalysis())
    }

    it('should return initial state', () => {
        const { result } = renderUsePromptAnalysis()

        expect(result.current.isAnalyzing).toBe(false)
        expect(result.current.analysis).toBeNull()
        expect(typeof result.current.analyze).toBe('function')
    })

    describe('analyze', () => {
        it('should not analyze prompts shorter than 10 characters', async () => {
            const { result } = renderUsePromptAnalysis()

            await act(async () => {
                await result.current.analyze('short')
            })

            expect(mockFetch).not.toHaveBeenCalled()
            expect(result.current.analysis).toBeNull()
        })

        it('should not analyze empty prompts', async () => {
            const { result } = renderUsePromptAnalysis()

            await act(async () => {
                await result.current.analyze('')
            })

            expect(mockFetch).not.toHaveBeenCalled()
            expect(result.current.analysis).toBeNull()
        })

        it('should analyze prompts with 10+ characters', async () => {
            const { result } = renderUsePromptAnalysis()

            await act(async () => {
                await result.current.analyze('This is a longer prompt that should be analyzed')
            })

            await waitFor(() => {
                expect(mockFetch).toHaveBeenCalledTimes(1)
            })
            // fetch may receive (url, options) or a single Request object
            // depending on the whatwg-fetch polyfill wrapping in jest.setup.js
            const [firstArg, secondArg] = mockFetch.mock.calls[0]
            const url = typeof firstArg === 'string' ? firstArg : firstArg.url
            const method = typeof firstArg === 'string' ? secondArg?.method : firstArg.method
            const contentType = typeof firstArg === 'string'
                ? secondArg?.headers?.['Content-Type']
                : firstArg.headers.get('content-type')
            expect(url).toContain('/api/aioptimise/analyze-prompt')
            expect(method).toBe('POST')
            expect(contentType).toBe('application/json')

            await waitFor(() => {
                expect(result.current.analysis).toEqual(mockAnalysis)
            })
        })

        it('should set isAnalyzing during analysis', async () => {
            // Create a delayed response
            let resolvePromise: (value: any) => void
            mockFetch.mockReturnValueOnce(new Promise(resolve => {
                resolvePromise = resolve
            }))

            const { result } = renderUsePromptAnalysis()

            // Start analysis
            act(() => {
                result.current.analyze('This is a test prompt that should trigger analysis')
            })

            // Should be analyzing
            expect(result.current.isAnalyzing).toBe(true)

            // Resolve the promise
            await act(async () => {
                resolvePromise!({
                    ok: true,
                    json: async () => mockAnalysis,
                })
            })

            // Should no longer be analyzing
            await waitFor(() => {
                expect(result.current.isAnalyzing).toBe(false)
            })
        })

        it('should abort previous request when new analysis is triggered', async () => {
            const { result } = renderUsePromptAnalysis()

            // Start first analysis
            act(() => {
                result.current.analyze('First analysis prompt that is long enough')
            })

            // Start second analysis before first completes
            act(() => {
                result.current.analyze('Second analysis prompt that is also long enough')
            })

            await waitFor(() => {
                // Should only complete with the second analysis
                expect(result.current.isAnalyzing).toBe(false)
            })
        })

        it('should handle API errors gracefully', async () => {
            mockFetch.mockRejectedValueOnce(new Error('Network error'))

            const { result } = renderUsePromptAnalysis()

            await act(async () => {
                await result.current.analyze('Test prompt that should trigger error handling')
            })

            // Should not crash, analysis should be null
            expect(result.current.analysis).toBeNull()
            expect(result.current.isAnalyzing).toBe(false)
        })

        it('should handle non-ok response gracefully', async () => {
            mockFetch.mockResolvedValueOnce({
                ok: false,
                status: 500,
            })

            const { result } = renderUsePromptAnalysis()

            await act(async () => {
                await result.current.analyze('Test prompt for error response handling')
            })

            // Should not crash
            expect(result.current.analysis).toBeNull()
            expect(result.current.isAnalyzing).toBe(false)
        })
    })
})
