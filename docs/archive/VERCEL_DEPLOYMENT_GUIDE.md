# Vercel Deployment Guide - AI Cost Guardian Enterprise

## 🚀 Pre-Deployment Checklist

### ✅ Build Status
- ✅ Production build successful (verified 2025-11-05)
- ✅ All TypeScript errors resolved
- ✅ All API routes have proper dynamic rendering
- ✅ No hardcoded localhost URLs in production code
- ✅ Enterprise features implemented and tested
- ✅ Thread management features working (starring, pinning, sharing)
- ✅ AIOptimise chat with cost tracking functional
- ✅ Glass Morphism design system applied consistently

## 📋 Environment Variables for Vercel

Add these to your Vercel project settings:

### Required Variables
```env
# Database (Use your production database - Neon, Supabase, or other PostgreSQL)
DATABASE_URL="postgresql://[YOUR_PRODUCTION_DB_URL]?sslmode=require"

# NextAuth (CRITICAL: Must match your deployment URL)
NEXTAUTH_URL="https://[YOUR_DOMAIN].vercel.app"
NEXTAUTH_SECRET="[GENERATE_WITH: openssl rand -base64 32]"

# Google OAuth (Get from Google Cloud Console)
GOOGLE_CLIENT_ID="[YOUR_GOOGLE_CLIENT_ID].apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="[YOUR_GOOGLE_CLIENT_SECRET]"

# Encryption (CRITICAL: 64-character hex key for API key encryption)
# Generate with: openssl rand -hex 32
# IMPORTANT: Must be the SAME key used to encrypt existing API keys in your database
# If changing this key, all existing API keys will become unreadable!
ENCRYPTION_KEY="[YOUR_64_CHARACTER_HEX_KEY]"
```

### ⚠️ CRITICAL: Encryption Key Warning
**The `ENCRYPTION_KEY` must remain consistent!**
- Used to encrypt/decrypt user API keys stored in the database
- If you change this key, all previously encrypted API keys will become unusable
- For production deployment from existing dev database, use the SAME key
- For new deployment, generate a new key and keep it secure

### Optional Slack Integration
```env
# AssetWorks Slack
SLACK_ASSETWORKS_WEBHOOK_URL="[YOUR_WEBHOOK_URL]"
SLACK_ASSETWORKS_APP_ID="[YOUR_APP_ID]"
SLACK_ASSETWORKS_CLIENT_ID="[YOUR_CLIENT_ID]"
SLACK_ASSETWORKS_CLIENT_SECRET="[YOUR_CLIENT_SECRET]"
SLACK_ASSETWORKS_SIGNING_SECRET="[YOUR_SIGNING_SECRET]"
SLACK_ASSETWORKS_APP_TOKEN="[YOUR_APP_TOKEN]"

# AiCostGuardian Slack
SLACK_AICOSTGUARDIAN_WEBHOOK_URL="[YOUR_WEBHOOK_URL]"
SLACK_AICOSTGUARDIAN_APP_ID="[YOUR_APP_ID]"
SLACK_AICOSTGUARDIAN_CLIENT_ID="[YOUR_CLIENT_ID]"
SLACK_AICOSTGUARDIAN_CLIENT_SECRET="[YOUR_CLIENT_SECRET]"
SLACK_AICOSTGUARDIAN_SIGNING_SECRET="[YOUR_SIGNING_SECRET]"
SLACK_AICOSTGUARDIAN_APP_TOKEN="[YOUR_APP_TOKEN]"

# Feature Flags
ENABLE_SLACK_NOTIFICATIONS="true"
ENABLE_EMAIL_NOTIFICATIONS="false"
```

## 🔧 Deployment Steps

### Quick Deploy (5 minutes)

#### 1. Prepare Your Database
Set up a PostgreSQL database (recommended providers):
- **Neon** (https://neon.tech) - Serverless PostgreSQL, free tier available
- **Supabase** (https://supabase.com) - PostgreSQL with additional features
- **Vercel Postgres** (https://vercel.com/storage/postgres) - Native Vercel integration

Get your `DATABASE_URL` connection string.

#### 2. Set Up Google OAuth
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project or select existing
3. Enable Google+ API
4. Go to Credentials → Create Credentials → OAuth 2.0 Client ID
5. Add authorized redirect URIs:
   - Development: `http://localhost:3000/api/auth/callback/google`
   - Production: `https://YOUR-DOMAIN.vercel.app/api/auth/callback/google`
6. Save Client ID and Client Secret

#### 3. Generate Security Keys
```bash
# Generate NEXTAUTH_SECRET
openssl rand -base64 32

# Generate ENCRYPTION_KEY (64 characters)
openssl rand -hex 32
```

#### 4. Deploy to Vercel
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone)

**OR manually:**

1. Go to [vercel.com](https://vercel.com)
2. Click "Add New" → "Project"
3. Import your GitHub repository
4. Framework preset will auto-detect: **Next.js**
5. Add environment variables (click "Environment Variables"):
   - `DATABASE_URL`
   - `NEXTAUTH_URL` (will be `https://your-project.vercel.app`)
   - `NEXTAUTH_SECRET`
   - `GOOGLE_CLIENT_ID`
   - `GOOGLE_CLIENT_SECRET`
   - `ENCRYPTION_KEY`
6. Click "Deploy"

#### 5. Update Google OAuth
After deployment, get your Vercel URL and add to Google OAuth:
```
https://your-project.vercel.app/api/auth/callback/google
```

### 3. Post-Deployment Database Setup
After deployment, run these commands:

```bash
# 1. Generate Prisma client
npx prisma generate

# 2. Push schema to production database
npx prisma db push

# 3. Seed initial data (organizations and users)
npx tsx prisma/seed-enterprise.ts
```

### 4. Update OAuth Redirect URLs
In Google Cloud Console, add your production URL:
```
https://[YOUR_DOMAIN].vercel.app/api/auth/callback/google
```

## 🧪 Post-Deployment Testing

### 1. Super Admin Access
- Login with: victor@aicostguardian.com
- Navigate to: /super-admin
- Verify organization management works

### 2. Organization Admin
- Login with: tech.admin@assetworks.ai
- Navigate to: /organization/members
- Test member management

### 3. API Endpoints
Test these endpoints:
- `/api/super-admin/organizations`
- `/api/organization/members`
- `/api/organization/stats`

## 📊 Enterprise Features Overview

### Super Admin Dashboard (`/super-admin`)
- Manage all organizations
- View platform statistics
- Create/edit/deactivate organizations
- Monitor revenue and growth

### Organization Management (`/organization/members`)
- Invite team members
- Bulk upload via CSV
- Role-based access control
- Usage tracking per member
- Slack notifications

### Security & Access Control
- **SUPER_ADMIN**: Platform administration
- **ADMIN**: Organization management
- **MANAGER**: Team management
- **USER**: Standard access
- **VIEWER**: Read-only access

## 🔒 Security Considerations

1. **Environment Variables**: Never commit sensitive keys
2. **Database**: Use connection pooling for production
3. **Authentication**: Ensure NEXTAUTH_SECRET is unique
4. **API Keys**: All stored encrypted in database
5. **Slack Webhooks**: Keep webhook URLs private

## 📱 Slack Webhook Configuration

To get actual webhook URLs:

### For AssetWorks:
1. Go to Slack App settings for AssetWorks
2. Navigate to "Incoming Webhooks"
3. Create webhook for desired channel
4. Copy webhook URL to env variable

### For AiCostGuardian:
1. Go to Slack App settings for AiCostGuardian
2. Navigate to "Incoming Webhooks"
3. Create webhook for desired channel
4. Copy webhook URL to env variable

## 🐛 Troubleshooting

### Database Connection Issues
- Verify DATABASE_URL is correct
- Check if database allows connections from Vercel IPs
- Ensure SSL mode is configured correctly

### Authentication Issues
- Verify NEXTAUTH_URL matches your domain
- Check Google OAuth redirect URLs
- Ensure NEXTAUTH_SECRET is set

### Build Failures
- Check build logs in Vercel dashboard
- Verify all environment variables are set
- Ensure Node version compatibility

## 📈 Monitoring

### Recommended Setup:
1. Enable Vercel Analytics
2. Set up error tracking (Sentry already configured)
3. Monitor database performance
4. Track API usage

## 🎯 Success Metrics

After deployment, verify:
- ✅ All pages load correctly
- ✅ Authentication works
- ✅ Database queries execute
- ✅ Enterprise features accessible
- ✅ Slack notifications sent (if configured)
- ✅ Performance metrics acceptable

## 📞 Support

For issues:
1. Check Vercel deployment logs
2. Review function logs for API errors
3. Verify environment variables
4. Check database connectivity

## 🚀 Launch Checklist

- [ ] Environment variables configured
- [ ] Database migrated and seeded
- [ ] OAuth redirect URLs updated
- [ ] Slack webhooks configured (optional)
- [ ] Super admin user created
- [ ] Test organizations created
- [ ] All features tested
- [ ] Performance validated
- [ ] Security reviewed
- [ ] Documentation updated

---

**Version**: 2.0.0-enterprise
**Last Updated**: 2025-08-13
**Status**: Production Ready