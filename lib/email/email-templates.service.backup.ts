/**
 * Email Templates Service
 * Comprehensive email templates for all notification types
 * Following Glass Morphism Design System
 */

import { resendEmailService } from './resend-email.service'
import prisma from '../prisma'

// Brand colors from design system
const BRAND_COLORS = {
  primary: '#667eea',      // Indigo
  primaryDark: '#764ba2',  // Purple
  success: '#10b981',      // Emerald
  warning: '#f59e0b',      // Amber
  error: '#ef4444',        // Red
  critical: '#dc2626',     // Dark Red
  background: '#0f172a',   // Dark Blue Gray
  surface: '#1e293b',      // Gray 800
  text: '#ffffff',         // White
  textSecondary: '#9ca3af' // Gray 400
}

/**
 * Base email template with glass morphism design
 */
function baseEmailTemplate(content: string, preheader?: string): string {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    ${preheader ? `<meta name="description" content="${preheader}">` : ''}
    <title>AI Cost Guardian</title>
    <style>
        body {
            margin: 0;
            padding: 0;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
        }
        .container {
            max-width: 600px;
            margin: 40px auto;
            background: rgba(30, 41, 59, 0.5);
            backdrop-filter: blur(20px);
            border-radius: 16px;
            border: 1px solid rgba(156, 163, 175, 0.2);
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
            overflow: hidden;
        }
        .header {
            background: linear-gradient(135deg, ${BRAND_COLORS.primary} 0%, ${BRAND_COLORS.primaryDark} 100%);
            padding: 32px;
            text-align: center;
        }
        .header-logo {
            font-size: 24px;
            font-weight: bold;
            color: white;
            margin: 0;
        }
        .content {
            padding: 32px;
            color: ${BRAND_COLORS.text};
        }
        .footer {
            padding: 24px;
            background: rgba(15, 23, 42, 0.3);
            text-align: center;
            border-top: 1px solid rgba(156, 163, 175, 0.1);
        }
        .footer-text {
            color: ${BRAND_COLORS.textSecondary};
            font-size: 12px;
            margin: 5px 0;
        }
        .footer-links a {
            color: ${BRAND_COLORS.primary};
            text-decoration: none;
            margin: 0 8px;
        }
        .button {
            display: inline-block;
            padding: 14px 28px;
            background: linear-gradient(135deg, ${BRAND_COLORS.primary} 0%, ${BRAND_COLORS.primaryDark} 100%);
            color: white;
            text-decoration: none;
            border-radius: 8px;
            font-weight: 600;
            margin: 16px 0;
        }
        .stat-card {
            background: rgba(31, 41, 55, 0.3);
            border: 1px solid rgba(156, 163, 175, 0.2);
            border-radius: 12px;
            padding: 20px;
            margin: 16px 0;
        }
        .stat-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 16px;
            margin: 20px 0;
        }
        .stat-item {
            background: rgba(31, 41, 55, 0.3);
            border: 1px solid rgba(156, 163, 175, 0.2);
            border-radius: 8px;
            padding: 16px;
            text-align: center;
        }
        .stat-label {
            color: ${BRAND_COLORS.textSecondary};
            font-size: 12px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin-bottom: 8px;
        }
        .stat-value {
            color: ${BRAND_COLORS.text};
            font-size: 28px;
            font-weight: bold;
        }
        .alert-box {
            padding: 16px;
            border-radius: 8px;
            margin: 20px 0;
        }
        .alert-critical {
            background: rgba(220, 38, 38, 0.1);
            border-left: 4px solid ${BRAND_COLORS.critical};
        }
        .alert-warning {
            background: rgba(245, 158, 11, 0.1);
            border-left: 4px solid ${BRAND_COLORS.warning};
        }
        .alert-success {
            background: rgba(16, 185, 129, 0.1);
            border-left: 4px solid ${BRAND_COLORS.success};
        }
        h1 {
            color: ${BRAND_COLORS.text};
            font-size: 24px;
            margin: 0 0 16px 0;
        }
        h2 {
            color: ${BRAND_COLORS.text};
            font-size: 20px;
            margin: 24px 0 12px 0;
        }
        p {
            color: ${BRAND_COLORS.textSecondary};
            line-height: 1.6;
            margin: 12px 0;
        }
        .highlight {
            color: ${BRAND_COLORS.primary};
            font-weight: 600;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin: 20px 0;
        }
        th {
            background: rgba(31, 41, 55, 0.3);
            color: ${BRAND_COLORS.textSecondary};
            padding: 12px;
            text-align: left;
            font-size: 12px;
            text-transform: uppercase;
        }
        td {
            padding: 12px;
            border-bottom: 1px solid rgba(156, 163, 175, 0.1);
            color: ${BRAND_COLORS.text};
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1 class="header-logo">AI Cost Guardian</h1>
        </div>
        ${content}
        <div class="footer">
            <p class="footer-text">AI Cost Guardian - Enterprise AI Usage Tracking</p>
            <div class="footer-links">
                <a href="${process.env.NEXT_PUBLIC_APP_URL || 'https://aicostguardian.com'}/dashboard">Dashboard</a> |
                <a href="${process.env.NEXT_PUBLIC_APP_URL || 'https://aicostguardian.com'}/settings/notifications">Settings</a> |
                <a href="${process.env.NEXT_PUBLIC_APP_URL || 'https://aicostguardian.com'}/help">Help</a>
            </div>
            <p class="footer-text" style="margin-top: 12px;">
                You're receiving this because you have notifications enabled.
                <a href="${process.env.NEXT_PUBLIC_APP_URL || 'https://aicostguardian.com'}/settings/notifications" style="color: ${BRAND_COLORS.primary};">Manage preferences</a>
            </p>
        </div>
    </div>
</body>
</html>
  `.trim()
}

/**
 * Email Templates Service Class
 */
export class EmailTemplatesService {
  /**
   * 1. COST THRESHOLD WARNING
   */
  static async sendCostThresholdWarning(userId: string, data: {
    currentCost: number
    threshold: number
    percentage: number
    provider?: string
    timeframe: string
  }) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, name: true, organization: { select: { name: true } } }
    })

    if (!user?.email) throw new Error('User email not found')

    const content = `
      <div class="content">
        <h1>⚠️ Cost Threshold Warning</h1>
        <p>Hi ${user.name || 'there'},</p>
        <p>Your AI usage costs are approaching the configured threshold.</p>

        <div class="alert-box alert-warning">
          <div class="stat-grid">
            <div class="stat-item">
              <div class="stat-label">Current Spend</div>
              <div class="stat-value">$${data.currentCost.toFixed(2)}</div>
            </div>
            <div class="stat-item">
              <div class="stat-label">Threshold</div>
              <div class="stat-value">$${data.threshold.toFixed(2)}</div>
            </div>
          </div>
          <p style="text-align: center; margin: 0;">
            <strong style="color: ${BRAND_COLORS.warning};">${data.percentage}% of threshold reached</strong>
          </p>
        </div>

        ${data.provider ? `<p><strong>Provider:</strong> ${data.provider}</p>` : ''}
        <p><strong>Time period:</strong> ${data.timeframe}</p>

        <p>Consider reviewing your usage or adjusting your budget limits to avoid unexpected costs.</p>

        <center>
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/usage" class="button">View Usage Dashboard →</a>
        </center>
      </div>
    `

    return resendEmailService.sendEmail({
      to: user.email,
      subject: `⚠️ Cost Alert: ${data.percentage}% of Budget Used`,
      html: baseEmailTemplate(content),
      text: `Cost Alert: You've used ${data.percentage}% of your budget ($${data.currentCost} of $${data.threshold})`,
      tags: [
        { name: 'type', value: 'alert' },
        { name: 'category', value: 'cost_warning' },
        { name: 'severity', value: 'warning' }
      ]
    })
  }

  /**
   * 2. COST THRESHOLD CRITICAL
   */
  static async sendCostThresholdCritical(userId: string, data: {
    currentCost: number
    threshold: number
    percentage: number
    provider?: string
    timeframe: string
  }) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, name: true }
    })

    if (!user?.email) throw new Error('User email not found')

    const content = `
      <div class="content">
        <h1>🚨 CRITICAL: Cost Threshold Alert</h1>
        <p>Hi ${user.name || 'there'},</p>
        <p><strong style="color: ${BRAND_COLORS.critical};">Immediate action required!</strong> Your AI costs are critically high.</p>

        <div class="alert-box alert-critical">
          <div class="stat-grid">
            <div class="stat-item">
              <div class="stat-label">Current Spend</div>
              <div class="stat-value" style="color: ${BRAND_COLORS.critical};">$${data.currentCost.toFixed(2)}</div>
            </div>
            <div class="stat-item">
              <div class="stat-label">Threshold</div>
              <div class="stat-value">$${data.threshold.toFixed(2)}</div>
            </div>
          </div>
          <p style="text-align: center; margin: 0;">
            <strong style="color: ${BRAND_COLORS.critical}; font-size: 18px;">${data.percentage}% of threshold reached</strong>
          </p>
        </div>

        <h2>Recommended Actions:</h2>
        <ul>
          <li>Review recent API usage immediately</li>
          <li>Check for unusual activity or loops</li>
          <li>Consider pausing non-essential AI operations</li>
          <li>Increase budget if this usage is expected</li>
        </ul>

        <center>
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/usage" class="button">Take Action Now →</a>
        </center>
      </div>
    `

    return resendEmailService.sendEmail({
      to: user.email,
      subject: `🚨 CRITICAL: ${data.percentage}% of Budget Used - Action Required`,
      html: baseEmailTemplate(content),
      text: `CRITICAL ALERT: You've used ${data.percentage}% of your budget ($${data.currentCost} of $${data.threshold}). Immediate action required.`,
      tags: [
        { name: 'type', value: 'alert' },
        { name: 'category', value: 'cost_critical' },
        { name: 'severity', value: 'critical' }
      ]
    })
  }

  /**
   * 3. COST THRESHOLD EXCEEDED
   */
  static async sendCostThresholdExceeded(userId: string, data: {
    currentCost: number
    threshold: number
    overage: number
    provider?: string
    timeframe: string
  }) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, name: true }
    })

    if (!user?.email) throw new Error('User email not found')

    const content = `
      <div class="content">
        <h1>🔴 Budget Exceeded</h1>
        <p>Hi ${user.name || 'there'},</p>
        <p><strong style="color: ${BRAND_COLORS.critical};">Your budget has been exceeded.</strong></p>

        <div class="alert-box alert-critical">
          <div class="stat-grid">
            <div class="stat-item">
              <div class="stat-label">Current Spend</div>
              <div class="stat-value" style="color: ${BRAND_COLORS.critical};">$${data.currentCost.toFixed(2)}</div>
            </div>
            <div class="stat-item">
              <div class="stat-label">Budget Limit</div>
              <div class="stat-value">$${data.threshold.toFixed(2)}</div>
            </div>
          </div>
          <div class="stat-card" style="background: rgba(220, 38, 38, 0.1); text-align: center;">
            <div class="stat-label">Overage Amount</div>
            <div class="stat-value" style="color: ${BRAND_COLORS.critical};">+$${data.overage.toFixed(2)}</div>
          </div>
        </div>

        <h2>What Happens Next?</h2>
        <ul>
          <li>Your API usage will continue (no service interruption)</li>
          <li>All costs above budget will be tracked</li>
          <li>Review and adjust your budget in settings</li>
        </ul>

        <center>
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/settings/budgets" class="button">Adjust Budget →</a>
        </center>
      </div>
    `

    return resendEmailService.sendEmail({
      to: user.email,
      subject: `🔴 Budget Exceeded by $${data.overage.toFixed(2)}`,
      html: baseEmailTemplate(content),
      text: `Budget Exceeded: Current spend $${data.currentCost} exceeds your $${data.threshold} limit by $${data.overage}.`,
      tags: [
        { name: 'type', value: 'alert' },
        { name: 'category', value: 'budget_exceeded' },
        { name: 'severity', value: 'critical' }
      ]
    })
  }

  /**
   * 4. DAILY COST SPIKE
   */
  static async sendDailyCostSpike(userId: string, data: {
    todayCost: number
    yesterdayCost: number
    increasePercent: number
    topProvider?: string
    topModel?: string
  }) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, name: true }
    })

    if (!user?.email) throw new Error('User email not found')

    const content = `
      <div class="content">
        <h1>📈 Unusual Cost Spike Detected</h1>
        <p>Hi ${user.name || 'there'},</p>
        <p>We detected an unusual spike in your AI costs today compared to yesterday.</p>

        <div class="alert-box alert-warning">
          <div class="stat-grid">
            <div class="stat-item">
              <div class="stat-label">Today's Cost</div>
              <div class="stat-value">$${data.todayCost.toFixed(2)}</div>
            </div>
            <div class="stat-item">
              <div class="stat-label">Yesterday</div>
              <div class="stat-value">$${data.yesterdayCost.toFixed(2)}</div>
            </div>
          </div>
          <p style="text-align: center; margin: 0;">
            <strong style="color: ${BRAND_COLORS.warning}; font-size: 18px;">+${data.increasePercent}% increase</strong>
          </p>
        </div>

        ${data.topProvider || data.topModel ? `
          <div class="stat-card">
            <h3 style="color: ${BRAND_COLORS.text}; margin-top: 0;">Top Contributors</h3>
            ${data.topProvider ? `<p><strong>Provider:</strong> ${data.topProvider}</p>` : ''}
            ${data.topModel ? `<p><strong>Model:</strong> ${data.topModel}</p>` : ''}
          </div>
        ` : ''}

        <h2>Possible Causes:</h2>
        <ul>
          <li>Increased API usage or traffic</li>
          <li>New features or services launched</li>
          <li>Accidental loops or testing</li>
          <li>Model changes (using more expensive models)</li>
        </ul>

        <center>
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/analytics" class="button">Investigate Usage →</a>
        </center>
      </div>
    `

    return resendEmailService.sendEmail({
      to: user.email,
      subject: `📈 Daily Cost Spike: +${data.increasePercent}% Increase Detected`,
      html: baseEmailTemplate(content),
      text: `Cost Spike Alert: Today's cost ($${data.todayCost}) is ${data.increasePercent}% higher than yesterday ($${data.yesterdayCost}).`,
      tags: [
        { name: 'type', value: 'alert' },
        { name: 'category', value: 'cost_spike' },
        { name: 'severity', value: 'medium' }
      ]
    })
  }

  /**
   * 5. API KEY EXPIRING
   */
  static async sendApiKeyExpiring(userId: string, data: {
    provider: string
    keyName?: string
    daysUntilExpiry: number
    expiryDate: string
  }) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, name: true }
    })

    if (!user?.email) throw new Error('User email not found')

    const urgency = data.daysUntilExpiry <= 3 ? 'critical' : 'warning'

    const content = `
      <div class="content">
        <h1>🔑 API Key Expiring Soon</h1>
        <p>Hi ${user.name || 'there'},</p>
        <p>Your ${data.provider} API key ${data.keyName ? `"${data.keyName}"` : ''} will expire soon.</p>

        <div class="alert-box alert-${urgency}">
          <div class="stat-card">
            <div class="stat-label">Days Until Expiry</div>
            <div class="stat-value" style="color: ${urgency === 'critical' ? BRAND_COLORS.critical : BRAND_COLORS.warning};">
              ${data.daysUntilExpiry}
            </div>
          </div>
          <p style="text-align: center;">
            <strong>Expires on:</strong> ${data.expiryDate}
          </p>
        </div>

        <h2>Action Required:</h2>
        <ol>
          <li>Generate a new API key from ${data.provider}</li>
          <li>Update the key in AI Cost Guardian settings</li>
          <li>Test the new key to ensure it works</li>
          <li>Remove the old key after verification</li>
        </ol>

        <p><strong>⚠️ Important:</strong> Your AI services will stop working after the key expires.</p>

        <center>
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/settings/api-keys" class="button">Update API Key →</a>
        </center>
      </div>
    `

    return resendEmailService.sendEmail({
      to: user.email,
      subject: `🔑 ${data.provider} API Key Expires in ${data.daysUntilExpiry} Days`,
      html: baseEmailTemplate(content),
      text: `Your ${data.provider} API key will expire in ${data.daysUntilExpiry} days on ${data.expiryDate}. Please update it to avoid service interruption.`,
      tags: [
        { name: 'type', value: 'system' },
        { name: 'category', value: 'api_key_expiry' },
        { name: 'severity', value: urgency }
      ]
    })
  }

  /**
   * 6. NEW TEAM MEMBER INVITATION
   */
  static async sendTeamInvitation(email: string, data: {
    inviterName: string
    organizationName: string
    role: string
    inviteUrl: string
    expiresIn: string
  }) {
    const content = `
      <div class="content">
        <h1>👋 You're Invited!</h1>
        <p>Hi there,</p>
        <p><strong>${data.inviterName}</strong> has invited you to join <strong>${data.organizationName}</strong> on AI Cost Guardian.</p>

        <div class="stat-card">
          <p style="margin: 0;"><strong>Your Role:</strong> <span class="highlight">${data.role}</span></p>
          <p style="margin: 8px 0 0 0; font-size: 14px;">This invitation expires in <strong>${data.expiresIn}</strong></p>
        </div>

        <h2>What is AI Cost Guardian?</h2>
        <p>AI Cost Guardian helps teams track, optimize, and manage their AI API costs across providers like OpenAI, Anthropic, Google, and more.</p>

        <center>
          <a href="${data.inviteUrl}" class="button">Accept Invitation →</a>
        </center>

        <p style="font-size: 14px; color: ${BRAND_COLORS.textSecondary};">
          If you don't want to join, you can ignore this email. The invitation will expire automatically.
        </p>
      </div>
    `

    return resendEmailService.sendEmail({
      to: email,
      subject: `${data.inviterName} invited you to join ${data.organizationName}`,
      html: baseEmailTemplate(content),
      text: `${data.inviterName} invited you to join ${data.organizationName} as ${data.role}. Accept: ${data.inviteUrl}`,
      tags: [
        { name: 'type', value: 'invitation' },
        { name: 'category', value: 'team' }
      ]
    })
  }

  /**
   * 7. WEEKLY COST REPORT
   */
  static async sendWeeklyCostReport(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, name: true, organizationId: true }
    })

    if (!user?.email) throw new Error('User email not found')

    // Get date range
    const now = new Date()
    const weekStart = new Date(now)
    weekStart.setDate(now.getDate() - 7)

    // Query usage data
    const usage = await prisma.usageLog.groupBy({
      by: ['provider'],
      where: {
        userId: userId,
        timestamp: { gte: weekStart }
      },
      _sum: { cost: true, totalTokens: true },
      _count: { id: true }
    })

    const totalCost = usage.reduce((sum, u) => sum + (u._sum.cost || 0), 0)
    const totalRequests = usage.reduce((sum, u) => sum + u._count.id, 0)

    // Get previous week for comparison
    const prevWeekStart = new Date(weekStart)
    prevWeekStart.setDate(prevWeekStart.getDate() - 7)

    const prevUsage = await prisma.usageLog.aggregate({
      where: {
        userId: userId,
        timestamp: { gte: prevWeekStart, lt: weekStart }
      },
      _sum: { cost: true }
    })

    const prevCost = prevUsage._sum.cost || 0
    const costChange = prevCost > 0 ? ((totalCost - prevCost) / prevCost * 100).toFixed(1) : 0

    const providerRows = usage
      .sort((a, b) => (b._sum.cost || 0) - (a._sum.cost || 0))
      .slice(0, 5)
      .map(u => `
        <tr>
          <td><strong>${u.provider}</strong></td>
          <td style="text-align: right;">$${(u._sum.cost || 0).toFixed(2)}</td>
          <td style="text-align: right;">${u._count.id.toLocaleString()}</td>
        </tr>
      `).join('')

    const content = `
      <div class="content">
        <h1>📊 Your Weekly Cost Report</h1>
        <p>Hi ${user.name || 'there'},</p>
        <p>Here's your AI usage summary for the past 7 days.</p>

        <div class="stat-grid">
          <div class="stat-item">
            <div class="stat-label">Total Cost</div>
            <div class="stat-value">$${totalCost.toFixed(2)}</div>
            <p style="margin: 8px 0 0 0; font-size: 14px; color: ${Number(costChange) > 0 ? BRAND_COLORS.warning : BRAND_COLORS.success};">
              ${Number(costChange) > 0 ? '↑' : '↓'} ${Math.abs(Number(costChange))}% vs last week
            </p>
          </div>
          <div class="stat-item">
            <div class="stat-label">Total Requests</div>
            <div class="stat-value">${totalRequests.toLocaleString()}</div>
          </div>
        </div>

        <h2>Cost by Provider</h2>
        <table>
          <thead>
            <tr>
              <th>Provider</th>
              <th style="text-align: right;">Cost</th>
              <th style="text-align: right;">Requests</th>
            </tr>
          </thead>
          <tbody>
            ${providerRows}
          </tbody>
        </table>

        <center>
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/usage" class="button">View Full Report →</a>
        </center>
      </div>
    `

    return resendEmailService.sendEmail({
      to: user.email,
      subject: `📊 Weekly Report: $${totalCost.toFixed(2)} in AI Costs`,
      html: baseEmailTemplate(content),
      text: `Weekly AI Usage Report: Total cost $${totalCost.toFixed(2)} across ${totalRequests} requests.`,
      tags: [
        { name: 'type', value: 'report' },
        { name: 'category', value: 'weekly' }
      ]
    })
  }

  /**
   * 8. MONTHLY COST REPORT
   */
  static async sendMonthlyCostReport(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, name: true, organizationId: true }
    })

    if (!user?.email) throw new Error('User email not found')

    // Get current month data
    const now = new Date()
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)

    const usage = await prisma.usageLog.groupBy({
      by: ['provider'],
      where: {
        userId: userId,
        timestamp: { gte: monthStart }
      },
      _sum: { cost: true, totalTokens: true },
      _count: { id: true }
    })

    const totalCost = usage.reduce((sum, u) => sum + (u._sum.cost || 0), 0)
    const totalRequests = usage.reduce((sum, u) => sum + u._count.id, 0)
    const totalTokens = usage.reduce((sum, u) => sum + (u._sum.totalTokens || 0), 0)

    // Get CO2 savings
    const co2Stats = await prisma.usageLog.aggregate({
      where: {
        userId: userId,
        timestamp: { gte: monthStart }
      },
      _sum: { co2SavedGrams: true }
    })

    const co2Saved = (co2Stats._sum.co2SavedGrams || 0) / 1000 // Convert to kg

    const providerRows = usage
      .sort((a, b) => (b._sum.cost || 0) - (a._sum.cost || 0))
      .map(u => {
        const percentage = totalCost > 0 ? ((u._sum.cost || 0) / totalCost * 100).toFixed(1) : 0
        return `
          <tr>
            <td><strong>${u.provider}</strong></td>
            <td style="text-align: right;">$${(u._sum.cost || 0).toFixed(2)}</td>
            <td style="text-align: right;">${percentage}%</td>
            <td style="text-align: right;">${u._count.id.toLocaleString()}</td>
          </tr>
        `
      }).join('')

    const monthName = monthStart.toLocaleString('default', { month: 'long', year: 'numeric' })

    const content = `
      <div class="content">
        <h1>📈 Monthly Cost Report</h1>
        <p>Hi ${user.name || 'there'},</p>
        <p>Your comprehensive AI usage report for <strong>${monthName}</strong>.</p>

        <div class="stat-grid">
          <div class="stat-item">
            <div class="stat-label">Total Cost</div>
            <div class="stat-value" style="color: ${BRAND_COLORS.primary};">$${totalCost.toFixed(2)}</div>
          </div>
          <div class="stat-item">
            <div class="stat-label">Total Requests</div>
            <div class="stat-value">${totalRequests.toLocaleString()}</div>
          </div>
          <div class="stat-item">
            <div class="stat-label">Total Tokens</div>
            <div class="stat-value">${(totalTokens / 1000000).toFixed(2)}M</div>
          </div>
          <div class="stat-item" style="background: rgba(16, 185, 129, 0.1); border-color: ${BRAND_COLORS.success};">
            <div class="stat-label" style="color: ${BRAND_COLORS.success};">CO₂ Saved</div>
            <div class="stat-value" style="color: ${BRAND_COLORS.success};">${co2Saved.toFixed(2)}kg</div>
          </div>
        </div>

        <h2>Cost Breakdown by Provider</h2>
        <table>
          <thead>
            <tr>
              <th>Provider</th>
              <th style="text-align: right;">Cost</th>
              <th style="text-align: right;">Share</th>
              <th style="text-align: right;">Requests</th>
            </tr>
          </thead>
          <tbody>
            ${providerRows}
          </tbody>
        </table>

        <div class="stat-card" style="background: rgba(16, 185, 129, 0.1);">
          <h3 style="color: ${BRAND_COLORS.success}; margin-top: 0;">🌱 Environmental Impact</h3>
          <p>By using AI Cost Guardian's intelligent model selection, you saved <strong>${co2Saved.toFixed(2)}kg of CO₂</strong> compared to always using the most powerful models.</p>
          <p style="font-size: 14px; margin-top: 12px;">
            That's equivalent to:
          </p>
          <ul style="margin: 8px 0;">
            <li>🚗 ${(co2Saved * 8.33).toFixed(0)}km of driving avoided</li>
            <li>🌳 ${(co2Saved / 21.77).toFixed(1)} trees for a day</li>
          </ul>
        </div>

        <center>
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/analytics" class="button">View Detailed Analytics →</a>
        </center>
      </div>
    `

    return resendEmailService.sendEmail({
      to: user.email,
      subject: `📈 ${monthName} Report: $${totalCost.toFixed(2)} in AI Costs`,
      html: baseEmailTemplate(content),
      text: `Monthly AI Usage Report for ${monthName}: Total cost $${totalCost.toFixed(2)} across ${totalRequests} requests. CO₂ saved: ${co2Saved.toFixed(2)}kg.`,
      tags: [
        { name: 'type', value: 'report' },
        { name: 'category', value: 'monthly' }
      ]
    })
  }

  /**
   * 9. UNUSUAL SPENDING PATTERN
   */
  static async sendUnusualSpendingPattern(userId: string, data: {
    anomalyType: string
    detectedCost: number
    expectedCost: number
    increasePercent: number
    provider?: string
    model?: string
    timeWindow: string
  }) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, name: true }
    })

    if (!user?.email) throw new Error('User email not found')

    const content = `
      <div class="content">
        <h1>🔍 Unusual Spending Pattern Detected</h1>
        <p>Hi ${user.name || 'there'},</p>
        <p>Our system detected an unusual spending pattern that deviates from your typical usage.</p>

        <div class="alert-box alert-warning">
          <h3 style="color: ${BRAND_COLORS.warning}; margin-top: 0;">${data.anomalyType}</h3>
          <div class="stat-grid">
            <div class="stat-item">
              <div class="stat-label">Detected Cost</div>
              <div class="stat-value" style="color: ${BRAND_COLORS.warning};">$${data.detectedCost.toFixed(2)}</div>
            </div>
            <div class="stat-item">
              <div class="stat-label">Expected Cost</div>
              <div class="stat-value">$${data.expectedCost.toFixed(2)}</div>
            </div>
          </div>
          <p style="text-align: center; margin: 16px 0 0 0;">
            <strong style="color: ${BRAND_COLORS.warning}; font-size: 18px;">+${data.increasePercent}% deviation from normal</strong>
          </p>
        </div>

        ${data.provider || data.model ? `
          <div class="stat-card">
            <h3 style="color: ${BRAND_COLORS.text}; margin-top: 0;">Pattern Details</h3>
            <p><strong>Time Window:</strong> ${data.timeWindow}</p>
            ${data.provider ? `<p><strong>Provider:</strong> ${data.provider}</p>` : ''}
            ${data.model ? `<p><strong>Model:</strong> ${data.model}</p>` : ''}
          </div>
        ` : ''}

        <h2>Common Causes:</h2>
        <ul>
          <li><strong>Runaway loops:</strong> Code repeatedly calling AI APIs</li>
          <li><strong>Model changes:</strong> Switching to more expensive models</li>
          <li><strong>Traffic spikes:</strong> Unexpected increase in user requests</li>
          <li><strong>Testing activities:</strong> Development or QA testing</li>
        </ul>

        <h2>Recommended Actions:</h2>
        <ol>
          <li>Check your application logs for unusual activity</li>
          <li>Review recent code deployments</li>
          <li>Verify API call frequency and patterns</li>
          <li>Set up rate limiting if not already enabled</li>
        </ol>

        <center>
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/analytics?view=anomalies" class="button">Investigate Pattern →</a>
        </center>
      </div>
    `

    return resendEmailService.sendEmail({
      to: user.email,
      subject: `🔍 Unusual Spending Pattern: ${data.increasePercent}% Above Normal`,
      html: baseEmailTemplate(content),
      text: `Unusual spending pattern detected: $${data.detectedCost} (${data.increasePercent}% above expected $${data.expectedCost}). Review your usage immediately.`,
      tags: [
        { name: 'type', value: 'alert' },
        { name: 'category', value: 'anomaly' },
        { name: 'severity', value: 'high' }
      ]
    })
  }

  /**
   * 10. API RATE LIMIT WARNING
   */
  static async sendApiRateLimitWarning(userId: string, data: {
    provider: string
    currentRate: number
    limit: number
    percentUsed: number
    resetTime: string
  }) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, name: true }
    })

    if (!user?.email) throw new Error('User email not found')

    const content = `
      <div class="content">
        <h1>⚡ API Rate Limit Warning</h1>
        <p>Hi ${user.name || 'there'},</p>
        <p>You're approaching the rate limit for <strong>${data.provider}</strong>.</p>

        <div class="alert-box alert-warning">
          <div class="stat-grid">
            <div class="stat-item">
              <div class="stat-label">Current Rate</div>
              <div class="stat-value">${data.currentRate.toLocaleString()}</div>
            </div>
            <div class="stat-item">
              <div class="stat-label">Rate Limit</div>
              <div class="stat-value">${data.limit.toLocaleString()}</div>
            </div>
          </div>
          <p style="text-align: center; margin: 16px 0 0 0;">
            <strong style="color: ${BRAND_COLORS.warning}; font-size: 18px;">${data.percentUsed}% of rate limit used</strong>
          </p>
        </div>

        <div class="stat-card">
          <p style="margin: 0;"><strong>Rate Limit Resets:</strong> ${data.resetTime}</p>
        </div>

        <h2>To Avoid Service Disruption:</h2>
        <ul>
          <li><strong>Implement request queuing</strong> to spread API calls over time</li>
          <li><strong>Add exponential backoff</strong> retry logic</li>
          <li><strong>Cache responses</strong> where possible to reduce API calls</li>
          <li><strong>Upgrade your plan</strong> with ${data.provider} for higher limits</li>
        </ul>

        <center>
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/usage?provider=${data.provider}" class="button">View Usage Details →</a>
        </center>
      </div>
    `

    return resendEmailService.sendEmail({
      to: user.email,
      subject: `⚡ ${data.provider} Rate Limit: ${data.percentUsed}% Used`,
      html: baseEmailTemplate(content),
      text: `Rate limit warning for ${data.provider}: ${data.currentRate} of ${data.limit} requests used (${data.percentUsed}%). Resets at ${data.resetTime}.`,
      tags: [
        { name: 'type', value: 'alert' },
        { name: 'category', value: 'rate_limit' },
        { name: 'severity', value: 'medium' }
      ]
    })
  }

  /**
   * 11. API RATE LIMIT EXCEEDED
   */
  static async sendApiRateLimitExceeded(userId: string, data: {
    provider: string
    requestsBlocked: number
    resetTime: string
    duration: string
  }) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, name: true }
    })

    if (!user?.email) throw new Error('User email not found')

    const content = `
      <div class="content">
        <h1>🚫 API Rate Limit Exceeded</h1>
        <p>Hi ${user.name || 'there'},</p>
        <p><strong style="color: ${BRAND_COLORS.critical};">Your application has exceeded the rate limit for ${data.provider}.</strong></p>

        <div class="alert-box alert-critical">
          <div class="stat-card" style="background: rgba(220, 38, 38, 0.1); text-align: center;">
            <div class="stat-label">Requests Blocked</div>
            <div class="stat-value" style="color: ${BRAND_COLORS.critical};">${data.requestsBlocked.toLocaleString()}</div>
            <p style="margin: 8px 0 0 0; font-size: 14px;">Over the past ${data.duration}</p>
          </div>
        </div>

        <div class="stat-card">
          <h3 style="color: ${BRAND_COLORS.text}; margin-top: 0;">⏱️ Rate Limit Status</h3>
          <p><strong>Resets at:</strong> ${data.resetTime}</p>
          <p style="margin: 8px 0 0 0; font-size: 14px; color: ${BRAND_COLORS.textSecondary};">
            Your requests will resume automatically after the reset time.
          </p>
        </div>

        <h2>Immediate Actions:</h2>
        <ol>
          <li><strong>Implement retry logic</strong> with exponential backoff</li>
          <li><strong>Queue failed requests</strong> to retry after reset</li>
          <li><strong>Review your API usage patterns</strong> for optimization opportunities</li>
          <li><strong>Contact ${data.provider} support</strong> to request limit increase</li>
        </ol>

        <h2>Long-term Solutions:</h2>
        <ul>
          <li>Upgrade to a higher-tier plan with ${data.provider}</li>
          <li>Implement request caching to reduce API calls</li>
          <li>Set up request rate limiting in your application</li>
          <li>Use multiple API keys to distribute load</li>
        </ul>

        <center>
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/settings/api-keys" class="button">Manage API Keys →</a>
        </center>
      </div>
    `

    return resendEmailService.sendEmail({
      to: user.email,
      subject: `🚫 ${data.provider} Rate Limit Exceeded - ${data.requestsBlocked} Requests Blocked`,
      html: baseEmailTemplate(content),
      text: `CRITICAL: Rate limit exceeded for ${data.provider}. ${data.requestsBlocked} requests blocked. Resets at ${data.resetTime}.`,
      tags: [
        { name: 'type', value: 'alert' },
        { name: 'category', value: 'rate_limit_exceeded' },
        { name: 'severity', value: 'critical' }
      ]
    })
  }

  /**
   * 12. USAGE QUOTA WARNING
   */
  static async sendUsageQuotaWarning(userId: string, data: {
    quotaType: string
    currentUsage: number
    quotaLimit: number
    percentUsed: number
    resetDate: string
  }) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, name: true }
    })

    if (!user?.email) throw new Error('User email not found')

    const content = `
      <div class="content">
        <h1>📊 Usage Quota Warning</h1>
        <p>Hi ${user.name || 'there'},</p>
        <p>Your ${data.quotaType} usage is approaching the quota limit.</p>

        <div class="alert-box alert-warning">
          <div class="stat-grid">
            <div class="stat-item">
              <div class="stat-label">Current Usage</div>
              <div class="stat-value">${data.currentUsage.toLocaleString()}</div>
            </div>
            <div class="stat-item">
              <div class="stat-label">Quota Limit</div>
              <div class="stat-value">${data.quotaLimit.toLocaleString()}</div>
            </div>
          </div>
          <p style="text-align: center; margin: 16px 0 0 0;">
            <strong style="color: ${BRAND_COLORS.warning}; font-size: 18px;">${data.percentUsed}% of quota used</strong>
          </p>
        </div>

        <div class="stat-card">
          <p style="margin: 0;"><strong>Quota Resets:</strong> ${data.resetDate}</p>
        </div>

        <h2>What Happens When Quota is Exceeded?</h2>
        <ul>
          <li>New API requests may be throttled or blocked</li>
          <li>Your application could experience service interruptions</li>
          <li>You may need to upgrade your plan to continue</li>
        </ul>

        <h2>Recommended Actions:</h2>
        <ol>
          <li>Monitor your usage closely until the quota resets</li>
          <li>Optimize API calls to reduce unnecessary requests</li>
          <li>Consider upgrading to a higher quota plan</li>
          <li>Implement usage tracking in your application</li>
        </ol>

        <center>
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/settings/billing" class="button">Upgrade Plan →</a>
        </center>
      </div>
    `

    return resendEmailService.sendEmail({
      to: user.email,
      subject: `📊 Usage Quota: ${data.percentUsed}% of ${data.quotaType} Used`,
      html: baseEmailTemplate(content),
      text: `Usage quota warning: ${data.currentUsage} of ${data.quotaLimit} ${data.quotaType} used (${data.percentUsed}%). Resets ${data.resetDate}.`,
      tags: [
        { name: 'type', value: 'alert' },
        { name: 'category', value: 'quota_warning' },
        { name: 'severity', value: 'medium' }
      ]
    })
  }

  /**
   * 13. USAGE QUOTA EXCEEDED
   */
  static async sendUsageQuotaExceeded(userId: string, data: {
    quotaType: string
    usage: number
    limit: number
    overage: number
    resetDate: string
  }) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, name: true }
    })

    if (!user?.email) throw new Error('User email not found')

    const content = `
      <div class="content">
        <h1>🚫 Usage Quota Exceeded</h1>
        <p>Hi ${user.name || 'there'},</p>
        <p><strong style="color: ${BRAND_COLORS.critical};">You have exceeded your ${data.quotaType} quota.</strong></p>

        <div class="alert-box alert-critical">
          <div class="stat-grid">
            <div class="stat-item">
              <div class="stat-label">Current Usage</div>
              <div class="stat-value" style="color: ${BRAND_COLORS.critical};">${data.usage.toLocaleString()}</div>
            </div>
            <div class="stat-item">
              <div class="stat-label">Quota Limit</div>
              <div class="stat-value">${data.limit.toLocaleString()}</div>
            </div>
          </div>
          <div class="stat-card" style="background: rgba(220, 38, 38, 0.1); text-align: center;">
            <div class="stat-label">Overage</div>
            <div class="stat-value" style="color: ${BRAND_COLORS.critical};">+${data.overage.toLocaleString()}</div>
          </div>
        </div>

        <div class="stat-card">
          <p style="margin: 0;"><strong>Quota Resets:</strong> ${data.resetDate}</p>
        </div>

        <h2>⚠️ Impact on Your Service:</h2>
        <ul>
          <li><strong>Requests may be throttled</strong> or temporarily blocked</li>
          <li><strong>Service degradation</strong> possible until quota resets</li>
          <li><strong>Overage charges</strong> may apply depending on your plan</li>
        </ul>

        <h2>Immediate Actions Required:</h2>
        <ol>
          <li><strong>Upgrade your plan</strong> for immediate quota increase</li>
          <li><strong>Optimize your usage</strong> to reduce API calls</li>
          <li><strong>Contact support</strong> if you need a temporary quota increase</li>
          <li><strong>Wait for reset</strong> if usage can be deferred</li>
        </ol>

        <center>
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/settings/billing" class="button">Upgrade Now →</a>
        </center>
      </div>
    `

    return resendEmailService.sendEmail({
      to: user.email,
      subject: `🚫 URGENT: ${data.quotaType} Quota Exceeded by ${data.overage}`,
      html: baseEmailTemplate(content),
      text: `URGENT: ${data.quotaType} quota exceeded. Usage: ${data.usage} (limit: ${data.limit}, overage: ${data.overage}). Upgrade now or wait until ${data.resetDate}.`,
      tags: [
        { name: 'type', value: 'alert' },
        { name: 'category', value: 'quota_exceeded' },
        { name: 'severity', value: 'critical' }
      ]
    })
  }

  /**
   * 14. MODEL DEPRECATION
   */
  static async sendModelDeprecation(userId: string, data: {
    provider: string
    deprecatedModel: string
    recommendedModel: string
    deprecationDate: string
    daysUntilDeprecation: number
  }) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, name: true }
    })

    if (!user?.email) throw new Error('User email not found')

    // Query usage of deprecated model
    const modelUsage = await prisma.usageLog.aggregate({
      where: {
        userId: userId,
        provider: data.provider,
        model: data.deprecatedModel,
        timestamp: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } // Last 30 days
      },
      _count: { id: true },
      _sum: { cost: true }
    })

    const urgency = data.daysUntilDeprecation <= 7 ? 'critical' : 'warning'

    const content = `
      <div class="content">
        <h1>⚠️ Model Deprecation Notice</h1>
        <p>Hi ${user.name || 'there'},</p>
        <p><strong>${data.provider}</strong> is deprecating the <strong>${data.deprecatedModel}</strong> model.</p>

        <div class="alert-box alert-${urgency}">
          <div class="stat-card">
            <div class="stat-label">Days Until Deprecation</div>
            <div class="stat-value" style="color: ${urgency === 'critical' ? BRAND_COLORS.critical : BRAND_COLORS.warning};">
              ${data.daysUntilDeprecation}
            </div>
            <p style="margin: 8px 0 0 0;"><strong>Deprecation Date:</strong> ${data.deprecationDate}</p>
          </div>
        </div>

        <div class="stat-card">
          <h3 style="color: ${BRAND_COLORS.text}; margin-top: 0;">Your Usage (Last 30 Days)</h3>
          <div class="stat-grid">
            <div class="stat-item">
              <div class="stat-label">Requests</div>
              <div class="stat-value">${modelUsage._count.id.toLocaleString()}</div>
            </div>
            <div class="stat-item">
              <div class="stat-label">Cost</div>
              <div class="stat-value">$${(modelUsage._sum.cost || 0).toFixed(2)}</div>
            </div>
          </div>
        </div>

        <h2>✅ Recommended Migration Path:</h2>
        <div class="stat-card" style="background: rgba(102, 126, 234, 0.1);">
          <p style="margin: 0;">
            <strong style="color: ${BRAND_COLORS.primary};">Migrate to:</strong>
            <span style="font-size: 20px; color: ${BRAND_COLORS.text};">${data.recommendedModel}</span>
          </p>
        </div>

        <h2>Action Required:</h2>
        <ol>
          <li><strong>Update your code</strong> to use ${data.recommendedModel}</li>
          <li><strong>Test thoroughly</strong> to ensure compatibility</li>
          <li><strong>Update API configurations</strong> in AI Cost Guardian</li>
          <li><strong>Monitor performance</strong> after migration</li>
        </ol>

        <p style="color: ${BRAND_COLORS.textSecondary}; font-size: 14px;">
          <strong>Note:</strong> After ${data.deprecationDate}, requests to ${data.deprecatedModel} will fail.
        </p>

        <center>
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/models?migrate=${data.deprecatedModel}" class="button">View Migration Guide →</a>
        </center>
      </div>
    `

    return resendEmailService.sendEmail({
      to: user.email,
      subject: `⚠️ ${data.provider} ${data.deprecatedModel} Deprecated - ${data.daysUntilDeprecation} Days Left`,
      html: baseEmailTemplate(content),
      text: `Model deprecation: ${data.provider} ${data.deprecatedModel} will be deprecated on ${data.deprecationDate}. Migrate to ${data.recommendedModel}.`,
      tags: [
        { name: 'type', value: 'system' },
        { name: 'category', value: 'deprecation' },
        { name: 'severity', value: urgency }
      ]
    })
  }

  /**
   * 15. API KEY EXPIRED
   */
  static async sendApiKeyExpired(userId: string, data: {
    provider: string
    keyName?: string
    expiredDate: string
    affectedServices: string[]
  }) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, name: true }
    })

    if (!user?.email) throw new Error('User email not found')

    const content = `
      <div class="content">
        <h1>🔴 API Key Expired</h1>
        <p>Hi ${user.name || 'there'},</p>
        <p><strong style="color: ${BRAND_COLORS.critical};">Your ${data.provider} API key has expired.</strong></p>

        <div class="alert-box alert-critical">
          <div class="stat-card" style="background: rgba(220, 38, 38, 0.1);">
            <h3 style="color: ${BRAND_COLORS.critical}; margin-top: 0;">⛔ Service Interrupted</h3>
            <p style="margin: 8px 0 0 0;">
              <strong>Expired:</strong> ${data.expiredDate}
              ${data.keyName ? `<br><strong>Key:</strong> ${data.keyName}` : ''}
            </p>
          </div>
        </div>

        ${data.affectedServices.length > 0 ? `
          <div class="stat-card">
            <h3 style="color: ${BRAND_COLORS.text}; margin-top: 0;">🚫 Affected Services:</h3>
            <ul style="margin: 8px 0;">
              ${data.affectedServices.map(s => `<li>${s}</li>`).join('')}
            </ul>
          </div>
        ` : ''}

        <h2>⚠️ Critical Impact:</h2>
        <ul>
          <li><strong>All API requests to ${data.provider} are failing</strong></li>
          <li><strong>User-facing features may be broken</strong></li>
          <li><strong>Your application needs immediate attention</strong></li>
        </ul>

        <h2>Immediate Actions Required:</h2>
        <ol>
          <li><strong>Generate a new API key</strong> from ${data.provider} dashboard</li>
          <li><strong>Update the key</strong> in AI Cost Guardian settings</li>
          <li><strong>Test the integration</strong> to verify it works</li>
          <li><strong>Set up expiry reminders</strong> to prevent this in the future</li>
        </ol>

        <center>
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/settings/api-keys" class="button">Update API Key Now →</a>
        </center>

        <p style="color: ${BRAND_COLORS.textSecondary}; font-size: 14px; margin-top: 24px;">
          <strong>Tip:</strong> Enable auto-renewal for API keys when available to prevent future expirations.
        </p>
      </div>
    `

    return resendEmailService.sendEmail({
      to: user.email,
      subject: `🔴 URGENT: ${data.provider} API Key Expired - Action Required`,
      html: baseEmailTemplate(content),
      text: `URGENT: Your ${data.provider} API key expired on ${data.expiredDate}. All services are affected. Update immediately: ${process.env.NEXT_PUBLIC_APP_URL}/settings/api-keys`,
      tags: [
        { name: 'type', value: 'system' },
        { name: 'category', value: 'api_key_expired' },
        { name: 'severity', value: 'critical' }
      ]
    })
  }

  /**
   * 16. PROVIDER OUTAGE
   */
  static async sendProviderOutage(userId: string, data: {
    provider: string
    outageType: 'partial' | 'complete'
    affectedRegions?: string[]
    estimatedResolution?: string
    statusPageUrl?: string
  }) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, name: true }
    })

    if (!user?.email) throw new Error('User email not found')

    const content = `
      <div class="content">
        <h1>⚠️ Provider Outage Detected</h1>
        <p>Hi ${user.name || 'there'},</p>
        <p>We detected an ongoing ${data.outageType} outage with <strong>${data.provider}</strong>.</p>

        <div class="alert-box alert-${data.outageType === 'complete' ? 'critical' : 'warning'}">
          <div class="stat-card">
            <h3 style="color: ${data.outageType === 'complete' ? BRAND_COLORS.critical : BRAND_COLORS.warning}; margin-top: 0;">
              ${data.outageType === 'complete' ? '🔴 Complete Outage' : '⚠️ Partial Outage'}
            </h3>
            <p style="margin: 8px 0 0 0;">
              <strong>Provider:</strong> ${data.provider}
            </p>
            ${data.estimatedResolution ? `
              <p style="margin: 8px 0 0 0;">
                <strong>Estimated Resolution:</strong> ${data.estimatedResolution}
              </p>
            ` : ''}
          </div>
        </div>

        ${data.affectedRegions && data.affectedRegions.length > 0 ? `
          <div class="stat-card">
            <h3 style="color: ${BRAND_COLORS.text}; margin-top: 0;">🌍 Affected Regions:</h3>
            <p>${data.affectedRegions.join(', ')}</p>
          </div>
        ` : ''}

        <h2>What This Means:</h2>
        <ul>
          <li>${data.outageType === 'complete' ? 'All API requests to ' + data.provider + ' are failing' : 'Some API requests may be failing or slow'}</li>
          <li>This is not an issue with your configuration</li>
          <li>The provider is working on resolving the issue</li>
          <li>Your service will resume automatically when the outage is resolved</li>
        </ul>

        <h2>Recommended Actions:</h2>
        <ol>
          <li><strong>Implement fallback providers</strong> to maintain service continuity</li>
          <li><strong>Monitor the situation</strong> on the provider's status page</li>
          <li><strong>Communicate with your users</strong> about potential delays</li>
          <li><strong>Set up retry logic</strong> for failed requests</li>
        </ol>

        ${data.statusPageUrl ? `
          <center>
            <a href="${data.statusPageUrl}" class="button" target="_blank">View Status Page →</a>
          </center>
        ` : ''}

        <p style="color: ${BRAND_COLORS.textSecondary}; font-size: 14px; margin-top: 24px;">
          We'll notify you when the outage is resolved and service is restored.
        </p>
      </div>
    `

    return resendEmailService.sendEmail({
      to: user.email,
      subject: `⚠️ ${data.provider} ${data.outageType === 'complete' ? 'Complete' : 'Partial'} Outage Detected`,
      html: baseEmailTemplate(content),
      text: `${data.provider} is experiencing a ${data.outageType} outage. ${data.estimatedResolution ? 'Estimated resolution: ' + data.estimatedResolution : 'Resolution time unknown.'}`,
      tags: [
        { name: 'type', value: 'system' },
        { name: 'category', value: 'outage' },
        { name: 'severity', value: data.outageType === 'complete' ? 'critical' : 'high' }
      ]
    })
  }

  /**
   * 17. INTEGRATION FAILURE
   */
  static async sendIntegrationFailure(userId: string, data: {
    integrationType: string
    errorMessage: string
    failureCount: number
    lastFailure: string
    troubleshootingUrl?: string
  }) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, name: true }
    })

    if (!user?.email) throw new Error('User email not found')

    const content = `
      <div class="content">
        <h1>🔧 Integration Failure</h1>
        <p>Hi ${user.name || 'there'},</p>
        <p>Your <strong>${data.integrationType}</strong> integration has failed multiple times.</p>

        <div class="alert-box alert-critical">
          <div class="stat-card" style="background: rgba(220, 38, 38, 0.1);">
            <div class="stat-grid">
              <div class="stat-item">
                <div class="stat-label">Failed Attempts</div>
                <div class="stat-value" style="color: ${BRAND_COLORS.critical};">${data.failureCount}</div>
              </div>
              <div class="stat-item">
                <div class="stat-label">Last Failure</div>
                <div class="stat-value" style="font-size: 16px;">${data.lastFailure}</div>
              </div>
            </div>
          </div>
        </div>

        <div class="stat-card">
          <h3 style="color: ${BRAND_COLORS.text}; margin-top: 0;">Error Details:</h3>
          <p style="background: rgba(0, 0, 0, 0.3); padding: 12px; border-radius: 6px; font-family: monospace; font-size: 14px; word-break: break-all;">
            ${data.errorMessage}
          </p>
        </div>

        <h2>Common Causes:</h2>
        <ul>
          <li><strong>Authentication issues:</strong> Expired or invalid credentials</li>
          <li><strong>Network problems:</strong> Connectivity or firewall issues</li>
          <li><strong>Configuration errors:</strong> Incorrect settings or endpoints</li>
          <li><strong>API changes:</strong> Provider updated their API</li>
        </ul>

        <h2>Troubleshooting Steps:</h2>
        <ol>
          <li><strong>Check your credentials</strong> for ${data.integrationType}</li>
          <li><strong>Verify network connectivity</strong> and firewall settings</li>
          <li><strong>Review configuration</strong> for any incorrect values</li>
          <li><strong>Check provider documentation</strong> for recent API changes</li>
          <li><strong>Test the integration</strong> after making changes</li>
        </ol>

        <center>
          <a href="${data.troubleshootingUrl || process.env.NEXT_PUBLIC_APP_URL + '/settings/integrations'}" class="button">Fix Integration →</a>
        </center>

        <p style="color: ${BRAND_COLORS.textSecondary}; font-size: 14px; margin-top: 24px;">
          <strong>Need help?</strong> Contact support with the error details above for assistance.
        </p>
      </div>
    `

    return resendEmailService.sendEmail({
      to: user.email,
      subject: `🔧 ${data.integrationType} Integration Failed - ${data.failureCount} Attempts`,
      html: baseEmailTemplate(content),
      text: `Integration failure: ${data.integrationType} has failed ${data.failureCount} times. Error: ${data.errorMessage}. Last failure: ${data.lastFailure}.`,
      tags: [
        { name: 'type', value: 'system' },
        { name: 'category', value: 'integration_failure' },
        { name: 'severity', value: 'high' }
      ]
    })
  }

  /**
   * 18. PAYMENT FAILED
   */
  static async sendPaymentFailed(userId: string, data: {
    amount: number
    lastFourDigits: string
    failureReason: string
    retryDate?: string
    invoiceUrl?: string
  }) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, name: true }
    })

    if (!user?.email) throw new Error('User email not found')

    const content = `
      <div class="content">
        <h1>💳 Payment Failed</h1>
        <p>Hi ${user.name || 'there'},</p>
        <p><strong style="color: ${BRAND_COLORS.critical};">We were unable to process your payment.</strong></p>

        <div class="alert-box alert-critical">
          <div class="stat-grid">
            <div class="stat-item">
              <div class="stat-label">Amount Due</div>
              <div class="stat-value" style="color: ${BRAND_COLORS.critical};">$${data.amount.toFixed(2)}</div>
            </div>
            <div class="stat-item">
              <div class="stat-label">Payment Method</div>
              <div class="stat-value" style="font-size: 18px;">•••• ${data.lastFourDigits}</div>
            </div>
          </div>
        </div>

        <div class="stat-card">
          <h3 style="color: ${BRAND_COLORS.text}; margin-top: 0;">Failure Reason:</h3>
          <p style="color: ${BRAND_COLORS.textSecondary};">${data.failureReason}</p>
          ${data.retryDate ? `
            <p style="margin: 12px 0 0 0;"><strong>Automatic Retry:</strong> ${data.retryDate}</p>
          ` : ''}
        </div>

        <h2>⚠️ Service Impact:</h2>
        <ul>
          <li>Your account remains active during the grace period</li>
          <li>Service may be suspended if payment is not received</li>
          <li>Usage tracking and analytics continue normally</li>
        </ul>

        <h2>Action Required:</h2>
        <ol>
          <li><strong>Update your payment method</strong> if the card has expired</li>
          <li><strong>Ensure sufficient funds</strong> are available</li>
          <li><strong>Contact your bank</strong> if the charge was declined</li>
          <li><strong>Retry the payment</strong> manually if needed</li>
        </ol>

        <center>
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/settings/billing" class="button">Update Payment Method →</a>
        </center>

        ${data.invoiceUrl ? `
          <p style="text-align: center; margin-top: 16px;">
            <a href="${data.invoiceUrl}" style="color: ${BRAND_COLORS.primary};">View Invoice</a>
          </p>
        ` : ''}

        <p style="color: ${BRAND_COLORS.textSecondary}; font-size: 14px; margin-top: 24px;">
          <strong>Questions?</strong> Contact our billing support team for assistance.
        </p>
      </div>
    `

    return resendEmailService.sendEmail({
      to: user.email,
      subject: `💳 Payment Failed - $${data.amount.toFixed(2)} Due`,
      html: baseEmailTemplate(content),
      text: `Payment failed: Unable to charge $${data.amount.toFixed(2)} to card ending in ${data.lastFourDigits}. Reason: ${data.failureReason}. Update your payment method immediately.`,
      tags: [
        { name: 'type', value: 'billing' },
        { name: 'category', value: 'payment_failed' },
        { name: 'severity', value: 'high' }
      ]
    })
  }

  /**
   * 19. SUBSCRIPTION EXPIRING
   */
  static async sendSubscriptionExpiring(userId: string, data: {
    planName: string
    expiryDate: string
    daysUntilExpiry: number
    renewalAmount: number
    features: string[]
  }) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, name: true }
    })

    if (!user?.email) throw new Error('User email not found')

    const urgency = data.daysUntilExpiry <= 3 ? 'critical' : 'warning'

    const content = `
      <div class="content">
        <h1>⏰ Subscription Expiring Soon</h1>
        <p>Hi ${user.name || 'there'},</p>
        <p>Your <strong>${data.planName}</strong> subscription will expire soon.</p>

        <div class="alert-box alert-${urgency}">
          <div class="stat-card">
            <div class="stat-label">Days Until Expiry</div>
            <div class="stat-value" style="color: ${urgency === 'critical' ? BRAND_COLORS.critical : BRAND_COLORS.warning};">
              ${data.daysUntilExpiry}
            </div>
            <p style="margin: 8px 0 0 0;"><strong>Expires on:</strong> ${data.expiryDate}</p>
          </div>
        </div>

        <div class="stat-card">
          <h3 style="color: ${BRAND_COLORS.text}; margin-top: 0;">📦 Current Plan Features:</h3>
          <ul style="margin: 8px 0;">
            ${data.features.map(f => `<li>${f}</li>`).join('')}
          </ul>
        </div>

        <h2>What Happens After Expiry:</h2>
        <ul>
          <li><strong>Access to premium features will be lost</strong></li>
          <li>Your account will be downgraded to the free tier</li>
          <li>Historical data will be preserved but with limited access</li>
          <li>You can renew anytime to restore full access</li>
        </ul>

        <div class="stat-card" style="background: rgba(102, 126, 234, 0.1);">
          <p style="margin: 0; text-align: center;">
            <strong>Renewal Amount:</strong>
            <span style="font-size: 24px; color: ${BRAND_COLORS.primary};">$${data.renewalAmount.toFixed(2)}</span>
            <span style="color: ${BRAND_COLORS.textSecondary};"> /month</span>
          </p>
        </div>

        <center>
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/settings/billing" class="button">Renew Subscription →</a>
        </center>

        <p style="color: ${BRAND_COLORS.textSecondary}; font-size: 14px; margin-top: 24px; text-align: center;">
          Enable auto-renewal to avoid service interruptions
        </p>
      </div>
    `

    return resendEmailService.sendEmail({
      to: user.email,
      subject: `⏰ ${data.planName} Expires in ${data.daysUntilExpiry} Days`,
      html: baseEmailTemplate(content),
      text: `Your ${data.planName} subscription expires in ${data.daysUntilExpiry} days on ${data.expiryDate}. Renew for $${data.renewalAmount}/month to keep your features.`,
      tags: [
        { name: 'type', value: 'billing' },
        { name: 'category', value: 'subscription_expiring' },
        { name: 'severity', value: urgency }
      ]
    })
  }

  /**
   * 20. MEMBER EXCEEDED LIMIT
   */
  static async sendMemberExceededLimit(userId: string, data: {
    memberName: string
    memberEmail: string
    limitType: string
    limit: number
    usage: number
    timeframe: string
  }) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, name: true, organization: { select: { name: true } } }
    })

    if (!user?.email) throw new Error('User email not found')

    const overage = data.usage - data.limit
    const percentOver = ((overage / data.limit) * 100).toFixed(0)

    const content = `
      <div class="content">
        <h1>👤 Team Member Limit Exceeded</h1>
        <p>Hi ${user.name || 'there'},</p>
        <p>Team member <strong>${data.memberName}</strong> has exceeded their ${data.limitType} limit.</p>

        <div class="alert-box alert-warning">
          <div class="stat-card">
            <p style="margin: 0;"><strong>Member:</strong> ${data.memberName} (${data.memberEmail})</p>
            <p style="margin: 8px 0 0 0;"><strong>Timeframe:</strong> ${data.timeframe}</p>
          </div>
          <div class="stat-grid" style="margin-top: 16px;">
            <div class="stat-item">
              <div class="stat-label">Current Usage</div>
              <div class="stat-value" style="color: ${BRAND_COLORS.warning};">${data.usage.toLocaleString()}</div>
            </div>
            <div class="stat-item">
              <div class="stat-label">Limit</div>
              <div class="stat-value">${data.limit.toLocaleString()}</div>
            </div>
          </div>
          <p style="text-align: center; margin: 16px 0 0 0;">
            <strong style="color: ${BRAND_COLORS.warning}; font-size: 18px;">+${percentOver}% over limit</strong>
          </p>
        </div>

        <h2>Recommended Actions:</h2>
        <ol>
          <li><strong>Review the member's usage patterns</strong> for any anomalies</li>
          <li><strong>Increase their limit</strong> if the usage is legitimate</li>
          <li><strong>Set up notifications</strong> for the team member</li>
          <li><strong>Discuss optimization</strong> strategies with the team</li>
        </ol>

        <h2>Team Management Options:</h2>
        <ul>
          <li>Adjust individual member limits</li>
          <li>Set up usage quotas per team or project</li>
          <li>Configure automatic alerts for team leads</li>
          <li>Review team-wide usage analytics</li>
        </ul>

        <center>
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/team/members?member=${data.memberEmail}" class="button">Manage Team Member →</a>
        </center>
      </div>
    `

    return resendEmailService.sendEmail({
      to: user.email,
      subject: `👤 ${data.memberName} Exceeded ${data.limitType} Limit by ${percentOver}%`,
      html: baseEmailTemplate(content),
      text: `Team member ${data.memberName} (${data.memberEmail}) exceeded their ${data.limitType} limit: ${data.usage} of ${data.limit} (${percentOver}% over).`,
      tags: [
        { name: 'type', value: 'team' },
        { name: 'category', value: 'member_limit' },
        { name: 'severity', value: 'medium' }
      ]
    })
  }

  /**
   * 21. SUSPICIOUS ACTIVITY
   */
  static async sendSuspiciousActivity(userId: string, data: {
    activityType: string
    severity: 'low' | 'medium' | 'high' | 'critical'
    description: string
    detectedAt: string
    ipAddress?: string
    location?: string
    affectedResources: string[]
  }) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, name: true }
    })

    if (!user?.email) throw new Error('User email not found')

    const severityColors = {
      low: BRAND_COLORS.success,
      medium: BRAND_COLORS.warning,
      high: BRAND_COLORS.error,
      critical: BRAND_COLORS.critical
    }

    const content = `
      <div class="content">
        <h1>🚨 Suspicious Activity Detected</h1>
        <p>Hi ${user.name || 'there'},</p>
        <p><strong style="color: ${severityColors[data.severity]};">We detected suspicious activity on your account.</strong></p>

        <div class="alert-box alert-${data.severity === 'critical' ? 'critical' : data.severity === 'low' ? 'success' : 'warning'}">
          <div class="stat-card" style="background: ${severityColors[data.severity]}20;">
            <h3 style="color: ${severityColors[data.severity]}; margin-top: 0; text-transform: uppercase;">
              ${data.severity} Severity: ${data.activityType}
            </h3>
            <p style="margin: 8px 0 0 0; color: ${BRAND_COLORS.text};">${data.description}</p>
          </div>
          <div class="stat-card" style="margin-top: 16px;">
            <p style="margin: 0;"><strong>Detected At:</strong> ${data.detectedAt}</p>
            ${data.ipAddress ? `<p style="margin: 8px 0 0 0;"><strong>IP Address:</strong> ${data.ipAddress}</p>` : ''}
            ${data.location ? `<p style="margin: 8px 0 0 0;"><strong>Location:</strong> ${data.location}</p>` : ''}
          </div>
        </div>

        ${data.affectedResources.length > 0 ? `
          <div class="stat-card">
            <h3 style="color: ${BRAND_COLORS.text}; margin-top: 0;">🎯 Affected Resources:</h3>
            <ul style="margin: 8px 0;">
              ${data.affectedResources.map(r => `<li>${r}</li>`).join('')}
            </ul>
          </div>
        ` : ''}

        <h2>Immediate Actions Required:</h2>
        <ol>
          <li><strong>Verify this activity</strong> - Was this you?</li>
          <li><strong>Review recent account changes</strong> and API activity</li>
          <li><strong>Change your password</strong> if you don't recognize this activity</li>
          <li><strong>Enable two-factor authentication</strong> for additional security</li>
          <li><strong>Revoke suspicious API keys</strong> immediately</li>
        </ol>

        <h2>Security Recommendations:</h2>
        <ul>
          <li>Review all active sessions and terminate unknown ones</li>
          <li>Audit team member access and permissions</li>
          <li>Enable IP whitelisting for API access</li>
          <li>Set up security alerts for unusual patterns</li>
          <li>Rotate all API keys if compromise is suspected</li>
        </ul>

        <center>
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/security/activity" class="button">Review Security Activity →</a>
        </center>

        <p style="color: ${BRAND_COLORS.textSecondary}; font-size: 14px; margin-top: 24px; text-align: center;">
          <strong>Not you?</strong> Secure your account immediately or contact support for assistance.
        </p>
      </div>
    `

    return resendEmailService.sendEmail({
      to: user.email,
      subject: `🚨 ${data.severity.toUpperCase()}: Suspicious Activity - ${data.activityType}`,
      html: baseEmailTemplate(content),
      text: `SECURITY ALERT (${data.severity}): ${data.activityType} detected at ${data.detectedAt}. ${data.description}. Review immediately: ${process.env.NEXT_PUBLIC_APP_URL}/security/activity`,
      tags: [
        { name: 'type', value: 'security' },
        { name: 'category', value: 'suspicious_activity' },
        { name: 'severity', value: data.severity }
      ]
    })
  }
}

// Export the service
export const emailTemplatesService = EmailTemplatesService
