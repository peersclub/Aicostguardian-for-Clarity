
const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
    const route = '/organization/permissions'
    try {
        const visibility = await prisma.pageVisibility.findUnique({
            where: { route }
        })
        console.log(`Visibility for ${route}:`, visibility)
    } catch (e) {
        console.error(e)
    } finally {
        await prisma.$disconnect()
    }
}

main()
