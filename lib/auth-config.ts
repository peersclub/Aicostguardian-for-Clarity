import GoogleProvider from 'next-auth/providers/google'
import CredentialsProvider from 'next-auth/providers/credentials'
import type { NextAuthOptions } from 'next-auth'
import { PrismaAdapter } from '@next-auth/prisma-adapter'
import prisma from '@/lib/prisma'

// Check if we're in build phase
const isBuildPhase = process.env.NEXT_PHASE === 'phase-production-build'

// Custom adapter with account linking fix
const customAdapter = !isBuildPhase ? {
  ...PrismaAdapter(prisma),
  linkAccount: async (account: any) => {
    // Check if user exists first
    const user = await prisma.user.findUnique({
      where: { id: account.userId }
    })

    if (!user) {
      throw new Error('User not found')
    }

    // Create the account link
    return await prisma.account.create({
      data: {
        userId: account.userId,
        type: account.type,
        provider: account.provider,
        providerAccountId: account.providerAccountId,
        refresh_token: account.refresh_token,
        access_token: account.access_token,
        expires_at: account.expires_at,
        token_type: account.token_type,
        scope: account.scope,
        id_token: account.id_token,
        session_state: account.session_state,
      }
    })
  }
} : undefined as any

export const authOptions: NextAuthOptions = {
  adapter: customAdapter,
  providers: [
    // Demo/Test Credentials Provider
    CredentialsProvider({
      name: 'Demo Account',
      credentials: {
        email: { label: "Email", type: "email", placeholder: "demo@example.com" },
        password: { label: "Password", type: "password", placeholder: "demo123" }
      },
      async authorize(credentials) {
        // Super Admin Account
        if (credentials?.email === 'admin@aicostguardian.com' && credentials?.password === 'admin@2024') {
          let user = await prisma.user.findUnique({
            where: { email: 'admin@aicostguardian.com' }
          })

          if (!user) {
            // Create organization first
            let org = await prisma.organization.findFirst({
              where: { domain: 'aicostguardian.com' }
            })

            if (!org) {
              org = await prisma.organization.create({
                data: {
                  name: 'AI Cost Guardian Admin',
                  domain: 'aicostguardian.com',
                  subscription: 'ENTERPRISE',
                  isActive: true,
                  billingCycle: 'MONTHLY',
                  allowedProviders: ['OPENAI', 'ANTHROPIC', 'GEMINI', 'GROK', 'PERPLEXITY']
                }
              })
            }

            user = await prisma.user.create({
              data: {
                email: 'admin@aicostguardian.com',
                name: 'Super Admin',
                role: 'SUPER_ADMIN',
                isSuperAdmin: true,
                organizationId: org.id,
                company: 'AI Cost Guardian'
              }
            })
          }

          return {
            id: user.id,
            email: user.email,
            name: user.name,
            image: user.image,
            company: user.company || '',
            isEnterpriseUser: user.role === 'SUPER_ADMIN' || user.role === 'ADMIN'
          }
        }

        // Regular Demo Account
        if (credentials?.email === 'demo@example.com' && credentials?.password === 'demo123') {
          let user = await prisma.user.findUnique({
            where: { email: 'demo@example.com' }
          })

          if (!user) {
            // Create demo organization
            let org = await prisma.organization.findFirst({
              where: { domain: 'example.com' }
            })

            if (!org) {
              org = await prisma.organization.create({
                data: {
                  name: 'Demo Company',
                  domain: 'example.com',
                  subscription: 'GROWTH',
                  isActive: true,
                  billingCycle: 'MONTHLY',
                  allowedProviders: ['OPENAI', 'ANTHROPIC', 'GEMINI']
                }
              })
            }

            user = await prisma.user.create({
              data: {
                email: 'demo@example.com',
                name: 'Demo User',
                role: 'USER',
                organizationId: org.id,
                company: 'Demo Company'
              }
            })
          }

          return {
            id: user.id,
            email: user.email,
            name: user.name,
            image: user.image,
            company: user.company || '',
            isEnterpriseUser: user.role === 'SUPER_ADMIN' || user.role === 'ADMIN'
          }
        }

        // Manager Demo Account
        if (credentials?.email === 'manager@example.com' && credentials?.password === 'manager123') {
          let user = await prisma.user.findUnique({
            where: { email: 'manager@example.com' }
          })

          if (!user) {
            // Use same demo organization
            let org = await prisma.organization.findFirst({
              where: { domain: 'example.com' }
            })

            if (!org) {
              org = await prisma.organization.create({
                data: {
                  name: 'Demo Company',
                  domain: 'example.com',
                  subscription: 'GROWTH',
                  isActive: true,
                  billingCycle: 'MONTHLY',
                  allowedProviders: ['OPENAI', 'ANTHROPIC', 'GEMINI']
                }
              })
            }

            user = await prisma.user.create({
              data: {
                email: 'manager@example.com',
                name: 'Manager User',
                role: 'ADMIN',
                organizationId: org.id,
                company: 'Demo Company'
              }
            })
          }

          return {
            id: user.id,
            email: user.email,
            name: user.name,
            image: user.image,
            company: user.company || '',
            isEnterpriseUser: user.role === 'SUPER_ADMIN' || user.role === 'ADMIN'
          }
        }

        return null
      }
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || 'placeholder',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || 'placeholder',
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          response_type: "code"
        }
      },
      // Allow linking accounts with the same email
      allowDangerousEmailAccountLinking: true,
    }),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      try {
        if (!user.email) return false

        console.log('🔐 SignIn attempt for:', user.email)

        // Handle OAuth account linking for existing users
        if (account?.provider === 'google') {
          const existingUser = await prisma.user.findUnique({
            where: { email: user.email },
            include: { accounts: true }
          })

          if (existingUser) {
            // Check if OAuth account is already linked
            const hasGoogleAccount = existingUser.accounts.some(
              acc => acc.provider === 'google'
            )

            if (!hasGoogleAccount) {
              console.log('🔗 Linking Google account to existing user:', user.email)
              // Link the OAuth account to the existing user
              await prisma.account.create({
                data: {
                  userId: existingUser.id,
                  type: account.type,
                  provider: account.provider,
                  providerAccountId: account.providerAccountId,
                  refresh_token: account.refresh_token,
                  access_token: account.access_token,
                  expires_at: account.expires_at,
                  token_type: account.token_type,
                  scope: account.scope,
                  id_token: account.id_token,
                  session_state: account.session_state,
                }
              })
            }

            console.log('✅ User authenticated:', user.email)
          }
        }

        // ALWAYS ALLOW SIGN IN - Remove all domain restrictions for testing
        return true
      } catch (error) {
        console.error('SignIn error:', error)
        return false
      }
    },
    async jwt({ token, user, account }) {
      try {
        // Initial sign in
        if (account && user) {
          token.id = user.id || user.email || 'unknown' // Set id early with fallback
          token.email = user.email
          token.name = user.name
          token.image = user.image

          // Always fetch or create user from database
          let dbUser = await prisma.user.findUnique({
            where: { email: user.email! },
            include: { organization: true }
          })

          // Auto-create user if doesn't exist
          if (!dbUser) {
            console.log('📝 Creating new user:', user.email)
            const domain = user.email?.split('@')[1] || 'default'
            const company = domain.split('.')[0]

            // PRIORITY: Check for pending invitation(s) for this email
            const pendingInvitation = await prisma.invitation.findFirst({
              where: {
                email: user.email!,
                acceptedAt: null,
                expiresAt: { gt: new Date() } // Not expired
              },
              orderBy: { createdAt: 'desc' }, // Most recent first
              include: { organization: true }
            })

            let organization: any
            let assignedRole = 'SUPER_ADMIN' // Default role

            if (pendingInvitation) {
              // User was invited - use the inviting organization
              console.log('📨 Found pending invitation from:', pendingInvitation.organization.name)
              organization = pendingInvitation.organization
              assignedRole = pendingInvitation.role || 'USER'

              // Mark invitation as accepted
              await prisma.invitation.update({
                where: { id: pendingInvitation.id },
                data: { acceptedAt: new Date() }
              })
              console.log('✅ Invitation accepted for org:', organization.name)
            } else {
              // No invitation - fall back to domain-based organization
              console.log('🔍 No invitation found, using domain-based org')
              organization = await prisma.organization.findFirst({
                where: { domain }
              })

              if (!organization) {
                organization = await prisma.organization.create({
                  data: {
                    name: company.charAt(0).toUpperCase() + company.slice(1),
                    domain,
                    subscription: 'ENTERPRISE', // Give everyone ENTERPRISE for testing
                    isActive: true,
                    billingCycle: 'MONTHLY',
                    allowedProviders: ['OPENAI', 'ANTHROPIC', 'GEMINI', 'GROK', 'PERPLEXITY']
                  }
                })
                console.log('🏢 Created organization:', organization.name)
              }
            }

            // Create user with the determined organization and role
            dbUser = await prisma.user.create({
              data: {
                email: user.email!,
                name: user.name || user.email?.split('@')[0],
                company: organization.name,
                role: assignedRole as any,
                organizationId: organization.id,
                departmentId: pendingInvitation?.departmentId || null,
                acceptedAt: new Date(), // Mark as accepted member
              },
              include: { organization: true }
            })
            console.log('✅ Created user:', dbUser.email, 'Role:', assignedRole, 'Org:', organization.name, 'Dept:', pendingInvitation?.departmentId)

            // CRITICAL: Create a "Shadow Membership" (Accepted Invitation) if it doesn't exist
            // This ensures that if the user switches to another org, they can switch back to this one
            if (!pendingInvitation) {
              await prisma.invitation.create({
                data: {
                  email: user.email!,
                  organizationId: organization.id,
                  role: assignedRole as any,
                  invitedBy: 'system',
                  token: `auto-${Date.now()}-${Math.random().toString(36).substring(7)}`,
                  expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year (effectively permanent)
                  acceptedAt: new Date()
                }
              })
              console.log('🔗 Created shadow membership for:', organization.name)
            }
          } else {
            console.log('✅ Existing user:', dbUser.email, 'Role:', dbUser.role)

            // Check for pending invitations for existing users too
            const pendingInvitations = await prisma.invitation.findMany({
              where: {
                email: user.email!,
                acceptedAt: null,
                expiresAt: { gt: new Date() }
              },
              include: { organization: true }
            })

            if (pendingInvitations.length > 0) {
              console.log(`📨 Found ${pendingInvitations.length} pending invitations for existing user`)

              // Mark all as accepted
              for (const inv of pendingInvitations) {
                await prisma.invitation.update({
                  where: { id: inv.id },
                  data: { acceptedAt: new Date() }
                })
                console.log(`✅ Accepted invitation for org: ${inv.organization.name}`)
              }
            }

            // Upgrade to SUPER_ADMIN if not already
            if (dbUser.role !== 'SUPER_ADMIN') {
              dbUser = await prisma.user.update({
                where: { id: dbUser.id },
                data: { role: 'SUPER_ADMIN' },
                include: { organization: true }
              })
              console.log('⬆️ Upgraded to SUPER_ADMIN')
            }
          }

          // Always use database user ID
          token.id = dbUser.id
          token.role = dbUser.role
          token.organizationId = dbUser.organizationId
          token.organization = dbUser.organization
          token.company = dbUser.company || dbUser.organization?.name || ''
        }
      } catch (error) {
        console.error('JWT callback error:', error)
        // Return basic token without database data
        if (user) {
          token.id = user.id || user.email || 'unknown' // Ensure id is always set with fallback
          token.email = user.email
          token.name = user.name
          token.image = user.image
          token.role = 'SUPER_ADMIN' // Default to SUPER_ADMIN for testing
        }
      }

      return token
    },
    async session({ session, token }) {
      if (session.user) {
        const user = session.user as any
        user.id = token.id as string
        user.role = token.role as string || 'SUPER_ADMIN'
        user.organizationId = token.organizationId as string
        user.organization = token.organization as any
        user.company = token.company as string
        // user.isEnterpriseUser = true

        // Also set at session level for API access
        (session as any).organizationId = token.organizationId as string
      }
      return session
    },
  },
  pages: {
    signIn: '/auth/signin',
    error: '/auth/error',
  },
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  useSecureCookies: process.env.NODE_ENV === 'production',
  cookies: {
    sessionToken: {
      name: `${process.env.NODE_ENV === 'production' ? '__Secure-' : ''}next-auth.session-token`,
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: process.env.NODE_ENV === 'production',
      },
    },
    callbackUrl: {
      name: `${process.env.NODE_ENV === 'production' ? '__Secure-' : ''}next-auth.callback-url`,
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: process.env.NODE_ENV === 'production',
      },
    },
    csrfToken: {
      name: `${process.env.NODE_ENV === 'production' ? '__Host-' : ''}next-auth.csrf-token`,
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: process.env.NODE_ENV === 'production',
      },
    },
  },
  debug: process.env.NODE_ENV === 'development' // Enable debug mode only in development
}