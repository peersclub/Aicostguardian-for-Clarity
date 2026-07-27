/**
 * EXPLAIN ANALYZE Wrapper for Prisma Queries
 * Provides query plan analysis for performance optimization
 */

import { Prisma, PrismaClient } from '@prisma/client'

export interface QueryPlan {
  query: string
  plan: any[]
  executionTime: number
  planningTime: number
  recommendations: string[]
}

export class ExplainAnalyzer {
  private prisma: PrismaClient

  constructor(prisma: PrismaClient) {
    this.prisma = prisma
  }

  /**
   * Analyze a raw SQL query with EXPLAIN ANALYZE
   */
  async analyzeQuery(query: string): Promise<QueryPlan> {
    const startTime = Date.now()

    try {
      // Run EXPLAIN ANALYZE
      const explainResult: any[] = await this.prisma.$queryRawUnsafe(`
        EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON) ${query}
      `)

      const plan = explainResult[0]?.['QUERY PLAN']?.[0] || explainResult[0]

      const executionTime = plan['Execution Time'] || 0
      const planningTime = plan['Planning Time'] || 0

      // Generate recommendations
      const recommendations = this.generateRecommendations(plan)

      return {
        query,
        plan: [plan],
        executionTime,
        planningTime,
        recommendations
      }
    } catch (error) {
      console.error('EXPLAIN ANALYZE error:', error)
      throw new Error(`Failed to analyze query: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  /**
   * Generate performance recommendations based on query plan
   */
  private generateRecommendations(plan: any): string[] {
    const recommendations: string[] = []

    // Check for sequential scans
    if (this.hasSequentialScan(plan)) {
      recommendations.push(
        'Sequential scan detected - consider adding an index on frequently queried columns'
      )
    }

    // Check for high cost
    if (plan['Total Cost'] > 10000) {
      recommendations.push(
        `High query cost detected (${Math.round(plan['Total Cost'])}) - consider query optimization or caching`
      )
    }

    // Check execution time
    if (plan['Execution Time'] > 1000) {
      recommendations.push(
        `Slow execution time (${Math.round(plan['Execution Time'])}ms) - query may need optimization`
      )
    }

    // Check for large row counts without limits
    if (plan['Plan Rows'] > 10000) {
      recommendations.push(
        `Large result set (${plan['Plan Rows']} rows) - consider adding LIMIT or pagination`
      )
    }

    // Check for nested loops with high iterations
    if (this.hasNestedLoops(plan) && plan['Actual Loops'] > 100) {
      recommendations.push(
        'High nested loop iterations detected - consider JOIN optimization or denormalization'
      )
    }

    // Check buffer usage
    if (plan['Shared Hit Blocks']) {
      const hitRate = plan['Shared Hit Blocks'] / (plan['Shared Hit Blocks'] + (plan['Shared Read Blocks'] || 0))
      if (hitRate < 0.9) {
        recommendations.push(
          `Low buffer cache hit rate (${Math.round(hitRate * 100)}%) - consider increasing shared_buffers`
        )
      }
    }

    return recommendations
  }

  /**
   * Check if plan contains sequential scans
   */
  private hasSequentialScan(plan: any): boolean {
    if (plan['Node Type'] === 'Seq Scan') return true
    if (plan['Plans']) {
      return plan['Plans'].some((subPlan: any) => this.hasSequentialScan(subPlan))
    }
    return false
  }

  /**
   * Check if plan contains nested loops
   */
  private hasNestedLoops(plan: any): boolean {
    if (plan['Node Type'] === 'Nested Loop') return true
    if (plan['Plans']) {
      return plan['Plans'].some((subPlan: any) => this.hasNestedLoops(subPlan))
    }
    return false
  }

  /**
   * Analyze a Prisma model query
   * This wraps Prisma operations to extract the SQL and run EXPLAIN
   */
  async analyzePrismaQuery(
    model: string,
    operation: 'findMany' | 'findFirst' | 'findUnique' | 'count' | 'aggregate',
    args: any
  ): Promise<QueryPlan> {
    // Enable query logging temporarily
    const originalLogLevel = process.env.DEBUG
    process.env.DEBUG = 'prisma:query'

    try {
      // Capture the generated SQL
      let capturedQuery = ''

      // Hook into Prisma's query logging
      const originalConsoleLog = console.log
      console.log = (...args: any[]) => {
        const message = args.join(' ')
        if (message.includes('SELECT') || message.includes('INSERT') || message.includes('UPDATE')) {
          capturedQuery = message
        }
      }

      // Execute the query (dry run)
      await (this.prisma as any)[model][operation](args).catch(() => {})

      // Restore console.log
      console.log = originalConsoleLog

      if (!capturedQuery) {
        throw new Error('Failed to capture Prisma query')
      }

      // Analyze the captured query
      return await this.analyzeQuery(capturedQuery)
    } finally {
      process.env.DEBUG = originalLogLevel
    }
  }

  /**
   * Compare multiple query strategies
   */
  async compareQueries(queries: { name: string; query: string }[]): Promise<{
    fastest: string
    results: Record<string, QueryPlan>
  }> {
    const results: Record<string, QueryPlan> = {}
    let fastestName = ''
    let fastestTime = Infinity

    for (const { name, query } of queries) {
      const plan = await this.analyzeQuery(query)
      results[name] = plan

      if (plan.executionTime < fastestTime) {
        fastestTime = plan.executionTime
        fastestName = name
      }
    }

    return { fastest: fastestName, results }
  }
}

/**
 * Singleton instance
 */
let explainAnalyzer: ExplainAnalyzer | null = null

export function getExplainAnalyzer(prisma: PrismaClient): ExplainAnalyzer {
  if (!explainAnalyzer) {
    explainAnalyzer = new ExplainAnalyzer(prisma)
  }
  return explainAnalyzer
}
