const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function addCollaborators() {
  const threadId = 'cmi2smkba00019knviy0mpwcd'
  const collaboratorsToAdd = [
    { email: 'sureshthejosephite@gmail.com', name: 'Suresh Joseph' },
    { email: 'victorsolmn@gmail.com', name: 'Victor Solomon' }
  ]

  try {
    console.log('🔍 Finding or creating users...\n')

    // Get thread owner info
    const thread = await prisma.aIThread.findUnique({
      where: { id: threadId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            organizationId: true,
            organization: true
          }
        }
      }
    })

    if (!thread) {
      console.error('❌ Thread not found!')
      process.exit(1)
    }

    console.log(`✅ Thread found: "${thread.title}"`)
    console.log(`   Owner: ${thread.user.email}\n`)

    // Process each collaborator
    for (const collab of collaboratorsToAdd) {
      console.log(`📧 Processing ${collab.email}...`)

      // Check if user exists
      let user = await prisma.user.findUnique({
        where: { email: collab.email }
      })

      // Create user if doesn't exist
      if (!user) {
        console.log(`   Creating new user...`)

        // Use the same organization as thread owner
        user = await prisma.user.create({
          data: {
            email: collab.email,
            name: collab.name,
            role: 'USER',
            organizationId: thread.user.organizationId,
            company: thread.user.organization?.name || 'AI Cost Guardian'
          }
        })
        console.log(`   ✅ User created: ${user.name}`)
      } else {
        console.log(`   ✅ User found: ${user.name || user.email}`)
      }

      // Check if already a collaborator
      const existingCollab = await prisma.threadCollaborator.findUnique({
        where: {
          threadId_userId: {
            threadId: threadId,
            userId: user.id
          }
        }
      })

      if (existingCollab) {
        console.log(`   ⚠️  Already a collaborator (role: ${existingCollab.role})`)
      } else {
        // Add as collaborator with EDITOR role
        await prisma.threadCollaborator.create({
          data: {
            threadId: threadId,
            userId: user.id,
            role: 'EDITOR',
            invitedBy: thread.userId,
            acceptedAt: new Date(),
            invitedAt: new Date(),
          }
        })
        console.log(`   ✅ Added as EDITOR collaborator`)
      }

      console.log('')
    }

    // Show final collaborator list
    const allCollaborators = await prisma.threadCollaborator.findMany({
      where: { threadId },
      include: {
        user: {
          select: { name: true, email: true }
        }
      }
    })

    console.log('🎉 Final collaborator list:')
    console.log(`   Owner: ${thread.user.email}`)
    allCollaborators.forEach(c => {
      console.log(`   ${c.role}: ${c.user.name || c.user.email} (${c.user.email})`)
    })

  } catch (error) {
    console.error('❌ Error:', error)
    throw error
  } finally {
    await prisma.$disconnect()
  }
}

addCollaborators()
  .then(() => {
    console.log('\n✅ Done!')
    process.exit(0)
  })
  .catch((error) => {
    console.error('\n❌ Failed:', error)
    process.exit(1)
  })
