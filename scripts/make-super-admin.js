
const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
    const email = 'sureshthejosephite@gmail.com'
    try {
        const user = await prisma.user.update({
            where: { email },
            data: { isSuperAdmin: true }
        })
        console.log(`Successfully updated ${email} to super admin. IsSuperAdmin: ${user.isSuperAdmin}`)
    } catch (e) {
        if (e.code === 'P2025') {
            console.log(`User ${email} not found. Creating user...`)
            // Optional: create if not exists, but usually we just want to update
            console.error("User not found!")
        } else {
            console.error(e)
        }
    } finally {
        await prisma.$disconnect()
    }
}

main()
