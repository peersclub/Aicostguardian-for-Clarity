import { PrismaClient } from '@prisma/client'

declare global {
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined
}

const prismaClientSingleton = () => {
  // Enhanced connection configuration
  const connectionLimit = parseInt(process.env.DATABASE_CONNECTION_LIMIT || '20')

  const client = new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
    datasources: {
      db: {
        url: process.env.DATABASE_URL
      }
    },
    // Enhanced error handling and performance
    errorFormat: process.env.NODE_ENV === 'production' ? 'minimal' : 'pretty',
  })

  // Add query performance monitoring in development
  // ($use middleware was removed in Prisma 6.15+; $extends is the replacement)
  if (process.env.NODE_ENV === 'development') {
    return client.$extends({
      query: {
        $allOperations: async ({ model, operation, args, query }) => {
          const before = Date.now()
          const result = await query(args)

          const queryTime = Date.now() - before
          if (queryTime > 1000) { // Log slow queries > 1s
            console.log(`🐌 Slow Query: ${model}.${operation} took ${queryTime}ms`)
          }

          return result
        },
      },
    }) as unknown as PrismaClient
  }

  return client
}

// Configure connection pool via DATABASE_URL parameters
// Add these to your DATABASE_URL:
// ?connection_limit=20 - Maximum number of connections in the pool
// &pool_timeout=10 - Seconds to wait for a connection from the pool
// &connect_timeout=10 - Seconds to wait for a new connection
// &socket_timeout=10 - Seconds of inactivity before closing a socket
// &statement_timeout=10 - Seconds before cancelling a query
// Example: postgresql://user:pass@host:5432/db?connection_limit=20&pool_timeout=10

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma = globalForPrisma.prisma ?? prismaClientSingleton()

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}

export default prisma