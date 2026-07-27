/**
 * Grant Super Admin Access
 *
 * This script grants super admin privileges to a user
 * Super admins can manage all organizations, users, and platform settings
 */

import { PrismaClient } from '@prisma/client'
import * as readline from 'readline'

const prisma = new PrismaClient()

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
})

function question(query: string): Promise<string> {
  return new Promise(resolve => rl.question(query, resolve))
}

async function main() {
  console.log('\n🔐 Super Admin Access Management\n')

  try {
    // List all users
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        isSuperAdmin: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    console.log('📋 Current Users:\n')
    users.forEach((user, index) => {
      const superAdminBadge = user.isSuperAdmin ? ' 👑 SUPER ADMIN' : ''
      console.log(`${index + 1}. ${user.email} (${user.name})${superAdminBadge}`)
    })

    console.log('\n')

    // Ask for user email
    const email = await question('Enter the email address to grant super admin access: ')

    if (!email || !email.trim()) {
      console.log('❌ Email is required')
      rl.close()
      return
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: { email: email.trim() }
    })

    if (!user) {
      console.log(`❌ User with email ${email} not found`)
      console.log('\nAvailable users:')
      users.forEach(u => console.log(`  - ${u.email}`))
      rl.close()
      return
    }

    if (user.isSuperAdmin) {
      console.log(`\n✅ ${email} is already a super admin!`)
      rl.close()
      return
    }

    // Confirm
    const confirm = await question(`\n⚠️  Grant super admin access to ${email}? (yes/no): `)

    if (confirm.toLowerCase() !== 'yes') {
      console.log('❌ Cancelled')
      rl.close()
      return
    }

    // Update user
    await prisma.user.update({
      where: { email: email.trim() },
      data: { isSuperAdmin: true }
    })

    console.log('\n✅ Super admin access granted successfully!')
    console.log(`\n👑 ${email} is now a super admin`)
    console.log('\nAccess the super admin panel at: http://localhost:3000/super-admin')
    console.log('\nFeatures available:')
    console.log('  ✅ View all organizations')
    console.log('  ✅ Create new organizations')
    console.log('  ✅ Activate/deactivate organizations')
    console.log('  ✅ View organization details and stats')
    console.log('  ✅ Manage users across all organizations')
    console.log('  ✅ Monitor platform revenue and growth')

  } catch (error) {
    console.error('\n❌ Error:', error)
  } finally {
    rl.close()
    await prisma.$disconnect()
  }
}

main()
