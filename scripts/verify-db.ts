
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
    console.log('🔍 Verifying Database Connection...')

    try {
        // 1. Check connection
        await prisma.$connect()
        console.log('✅ Database connected successfully')

        // 2. Check for demo user
        console.log('👤 Checking for demo@example.com...')
        let user = await prisma.user.findUnique({
            where: { email: 'demo@example.com' }
        })

        if (user) {
            console.log('✅ Demo user exists:', user.id)
        } else {
            console.log('⚠️ Demo user not found. Attempting to create...')

            // Create org if needed
            let org = await prisma.organization.findFirst({
                where: { domain: 'example.com' }
            })

            if (!org) {
                console.log('Creating example.com organization...')
                org = await prisma.organization.create({
                    data: {
                        name: 'Demo Company',
                        domain: 'example.com',
                        subscription: 'GROWTH',
                        isActive: true
                    }
                })
            }

            // Create user
            user = await prisma.user.create({
                data: {
                    email: 'demo@example.com',
                    name: 'Demo User',
                    role: 'USER',
                    organizationId: org.id,
                    company: 'Demo Company'
                }
            })
            console.log('✅ Demo user created successfully:', user.id)
        }

        // 3. List all users
        const count = await prisma.user.count()
        console.log(`📊 Total users in DB: ${count}`)

    } catch (error) {
        console.error('❌ Database verification failed:', error)
        process.exit(1)
    } finally {
        await prisma.$disconnect()
    }
}

main()
