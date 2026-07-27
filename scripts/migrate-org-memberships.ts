#!/usr/bin/env tsx

/**
 * Data Migration Script: Migrate existing user-org relationships to OrganizationMember table
 * 
 * This script:
 * 1. Finds all users with an organizationId
 * 2. Creates OrganizationMember records for each
 * 3. Sets primaryOrganizationId for each user
 * 
 * Run with: npx tsx scripts/migrate-org-memberships.ts
 */

import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function migrateOrganizationMemberships() {
    console.log('🚀 Starting Organization Membership Migration...\n')

    try {
        // 1. Find all users with an organization
        const usersWithOrg = await prisma.user.findMany({
            where: { organizationId: { not: null } },
            select: {
                id: true,
                email: true,
                organizationId: true,
                role: true,
                acceptedAt: true,
                createdAt: true,
                invitedBy: true,
                primaryOrganizationId: true
            }
        })

        console.log(`Found ${usersWithOrg.length} users with organizations to migrate\n`)

        let created = 0
        let skipped = 0
        let updated = 0

        for (const user of usersWithOrg) {
            // Check if membership already exists
            const existingMembership = await prisma.organizationMember.findUnique({
                where: {
                    userId_organizationId: {
                        userId: user.id,
                        organizationId: user.organizationId!
                    }
                }
            })

            if (existingMembership) {
                console.log(`  ⏭️  Skipped ${user.email} - membership already exists`)
                skipped++
                continue
            }

            // Create OrganizationMember record
            await prisma.organizationMember.create({
                data: {
                    userId: user.id,
                    organizationId: user.organizationId!,
                    role: user.role,
                    joinedAt: user.acceptedAt || user.createdAt,
                    invitedBy: user.invitedBy,
                    isActive: true
                }
            })
            console.log(`  ✅ Created membership for ${user.email} (${user.role})`)
            created++

            // Set primaryOrganizationId if not already set
            if (!user.primaryOrganizationId) {
                await prisma.user.update({
                    where: { id: user.id },
                    data: { primaryOrganizationId: user.organizationId }
                })
                console.log(`     📌 Set primary organization`)
                updated++
            }
        }

        console.log('\n📊 Migration Summary:')
        console.log(`   Created:  ${created} new memberships`)
        console.log(`   Skipped:  ${skipped} (already existed)`)
        console.log(`   Updated:  ${updated} primary org assignments`)
        console.log('\n✅ Migration completed successfully!')

    } catch (error) {
        console.error('\n❌ Migration failed:', error)
        throw error
    } finally {
        await prisma.$disconnect()
    }
}

// Run the migration
migrateOrganizationMemberships()
    .catch((error) => {
        console.error(error)
        process.exit(1)
    })
