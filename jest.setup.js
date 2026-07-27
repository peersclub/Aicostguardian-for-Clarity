// Load polyfills first
require('./jest.polyfills')

// fetch polyfill for MSW v1
import 'whatwg-fetch'

// Polyfill Response.json static method for Next.js API routes
// jsdom doesn't include this Web API method
if (!Response.json) {
  Response.json = function (data, init = {}) {
    const body = JSON.stringify(data)
    const response = new Response(body, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers || {}),
      },
    })
    return response
  }
}

// Mock next/server for API route testing
// NextResponse.json has issues with the Response body in jsdom
jest.mock('next/server', () => {
  const { NextRequest } = jest.requireActual('next/server')

  class MockNextResponse extends Response {
    static json(data, init = {}) {
      const body = JSON.stringify(data)
      return new MockNextResponse(body, {
        ...init,
        headers: {
          'Content-Type': 'application/json',
          ...(init?.headers || {}),
        },
      })
    }

    static redirect(url, status = 307) {
      return new MockNextResponse(null, {
        status,
        headers: { Location: url.toString() },
      })
    }

    static next(init) {
      return new MockNextResponse(null, init)
    }
  }

  return {
    NextRequest,
    NextResponse: MockNextResponse,
  }
})

// Jest setup for testing-library and MSW
import '@testing-library/jest-dom'
import { server } from './__tests__/mocks/server'

// Establish API mocking before all tests
beforeAll(() => server.listen({ onUnhandledRequest: 'warn' }))

// Reset any request handlers that we may add during the tests,
// so they don't affect other tests
afterEach(() => server.resetHandlers())

// Clean up after the tests are finished
afterAll(() => server.close())

// Mock environment variables
process.env.NEXTAUTH_URL = 'http://localhost:3000'
process.env.NEXTAUTH_SECRET = 'test-secret'

// Set base URL for fetch requests in tests
global.fetch = (url, ...args) => {
  const fullUrl = url.startsWith('/') ? `http://localhost:3000${url}` : url
  return require('whatwg-fetch').fetch(fullUrl, ...args)
}

// Mock next/navigation
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    prefetch: jest.fn(),
    back: jest.fn(),
    reload: jest.fn(),
    forward: jest.fn(),
    pathname: '/',
    query: {},
    asPath: '/',
  }),
  useSearchParams: () => ({
    get: jest.fn(),
  }),
  usePathname: () => '/',
}))

// Mock next-auth (server-side) - must be before next-auth/react
// This prevents ESM modules (jose, openid-client) from loading
jest.mock('next-auth', () => ({
  getServerSession: jest.fn().mockResolvedValue({
    user: {
      id: 'test-user-1',
      name: 'Test User',
      email: 'test@example.com',
      company: 'Test Company',
      isEnterpriseUser: false,
    },
    expires: '2025-12-31',
  }),
  default: jest.fn(),
}))

// Mock next-auth/react (client-side)
jest.mock('next-auth/react', () => ({
  useSession: () => ({
    data: {
      user: {
        id: 'test-user-1',
        name: 'Test User',
        email: 'test@example.com',
        company: 'Test Company',
        isEnterpriseUser: false,
      },
      expires: '2025-12-31',
    },
    status: 'authenticated',
  }),
  signIn: jest.fn(),
  signOut: jest.fn(),
  SessionProvider: ({ children }) => children,
}))

// Mock framer-motion to avoid animation issues in tests
jest.mock('framer-motion', () => {
  const React = require('react')
  return {
    motion: {
      div: React.forwardRef(({ children, ...props }, ref) =>
        React.createElement('div', { ...props, ref }, children)
      ),
      span: React.forwardRef(({ children, ...props }, ref) =>
        React.createElement('span', { ...props, ref }, children)
      ),
      button: React.forwardRef(({ children, ...props }, ref) =>
        React.createElement('button', { ...props, ref }, children)
      ),
      ul: React.forwardRef(({ children, ...props }, ref) =>
        React.createElement('ul', { ...props, ref }, children)
      ),
      li: React.forwardRef(({ children, ...props }, ref) =>
        React.createElement('li', { ...props, ref }, children)
      ),
      p: React.forwardRef(({ children, ...props }, ref) =>
        React.createElement('p', { ...props, ref }, children)
      ),
      nav: React.forwardRef(({ children, ...props }, ref) =>
        React.createElement('nav', { ...props, ref }, children)
      ),
      aside: React.forwardRef(({ children, ...props }, ref) =>
        React.createElement('aside', { ...props, ref }, children)
      ),
    },
    AnimatePresence: ({ children }) => children,
    useAnimation: () => ({
      start: jest.fn(),
      set: jest.fn(),
    }),
    useInView: () => true,
    useMotionValue: () => ({ get: () => 0, set: jest.fn() }),
    useTransform: () => ({ get: () => 0 }),
    useSpring: () => ({ get: () => 0 }),
  }
})

// Suppress console errors in tests
const originalError = console.error
beforeAll(() => {
  console.error = (...args) => {
    if (
      typeof args[0] === 'string' &&
      args[0].includes('Warning: ReactDOM.render')
    ) {
      return
    }
    originalError.call(console, ...args)
  }
})

afterAll(() => {
  console.error = originalError
})