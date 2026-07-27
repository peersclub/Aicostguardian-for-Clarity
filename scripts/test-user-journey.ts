import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
    try {
        console.log('Testing regularUsers query...')
        const regularUsers = await prisma.$queryRaw`
      SELECT COUNT(DISTINCT "userId") as count
      FROM "UsageLog"
      GROUP BY "userId"
      HAVING COUNT(*) >= 5
    `
        console.log('regularUsers result:', regularUsers)
        console.log('regularUsers length:', (regularUsers as any[]).length)

        console.log('Testing powerUsers query...')
        const powerUsers = await prisma.$queryRaw`
      SELECT COUNT(DISTINCT "userId") as count
      FROM "UsageLog"
      GROUP BY "userId"
      HAVING COUNT(*) >= 50
    `
        console.log('powerUsers result:', powerUsers)

    } catch (error) {
        console.error('Error running queries:', error)
    } finally {
        await prisma.$disconnect()
    }
}

main()
