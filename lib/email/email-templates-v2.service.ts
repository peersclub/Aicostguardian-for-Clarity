/**
 * Email Templates Service V2
 * Email-safe templates with proper color palette and table-based layouts
 * Designed to render correctly in all email clients (Gmail, Outlook, Apple Mail, etc.)
 */

import { resendEmailService } from './resend-email.service'
import prisma from '../prisma'

// Email-safe brand colors optimized for BOTH light and dark mode email clients
const EMAIL_COLORS = {
  // Brand colors from design system
  primary: '#667eea',        // Indigo-600
  primaryDark: '#764ba2',    // Purple-600

  // Backgrounds - Light theme (works in all email clients)
  bgWhite: '#ffffff',
  bgLight: '#f8fafc',        // Slate-50
  bgGray: '#f1f5f9',         // Slate-100

  // Card backgrounds with subtle color
  cardBg: '#fefefe',
  alertBg: '#fef3c7',        // Amber-100 for warnings

  // Text colors - Dark text for light backgrounds
  textDark: '#0f172a',       // Slate-900
  textGray: '#475569',       // Slate-600
  textMuted: '#64748b',      // Slate-500

  // Status colors (vibrant, work on any background)
  success: '#059669',        // Emerald-600
  warning: '#d97706',        // Amber-600
  error: '#dc2626',          // Red-600
  critical: '#991b1b',       // Red-800

  // Border colors
  border: '#e2e8f0',         // Slate-200
  borderDark: '#cbd5e1'      // Slate-300
}

/**
 * Email-safe base template using tables
 * Works in all email clients including Outlook, Gmail, Apple Mail
 */
function emailSafeTemplate(content: string, preheader?: string): string {
  return `
<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml">
<head>
    <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
    ${preheader ? `<meta name="description" content="${preheader}">` : ''}
    <title>AI Cost Guardian</title>
    <!--[if mso]>
    <style type="text/css">
        body, table, td {font-family: Arial, sans-serif !important;}
    </style>
    <![endif]-->
</head>
<body style="margin: 0; padding: 0; background-color: ${EMAIL_COLORS.bgLight}; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;">
    <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: ${EMAIL_COLORS.bgLight};">
        <tr>
            <td align="center" style="padding: 40px 20px;">
                <!-- Main Container -->
                <table border="0" cellpadding="0" cellspacing="0" width="600" style="max-width: 600px; background-color: ${EMAIL_COLORS.bgWhite}; border-radius: 12px; border: 1px solid ${EMAIL_COLORS.border}; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">

                    <!-- Header with Gradient -->
                    <tr>
                        <td align="center" style="background: linear-gradient(135deg, ${EMAIL_COLORS.primary} 0%, ${EMAIL_COLORS.primaryDark} 100%); padding: 32px; border-radius: 12px 12px 0 0;">
                            <table border="0" cellpadding="0" cellspacing="0">
                                <tr>
                                    <td align="center">
                                        <!-- Logo -->
                                        <img src="${process.env.NEXT_PUBLIC_APP_URL || 'https://aicostguardian.com'}/logo.png" alt="AI Cost Guardian" width="48" height="48" style="display: block; margin: 0 auto 12px auto; border-radius: 8px;" />
                                        <!-- Brand Name -->
                                        <h1 style="margin: 0 0 4px 0; color: #ffffff; font-size: 24px; font-weight: bold; letter-spacing: -0.5px;">AICostGuardian</h1>
                                        <p style="margin: 0; color: rgba(255, 255, 255, 0.8); font-size: 12px; text-transform: uppercase; letter-spacing: 1px;">Enterprise Edition</p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>

                    <!-- Content -->
                    <tr>
                        <td style="padding: 32px; color: ${EMAIL_COLORS.textDark};">
                            ${content}
                        </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                        <td style="padding: 24px; background-color: ${EMAIL_COLORS.bgGray}; text-align: center; border-top: 1px solid ${EMAIL_COLORS.border}; border-radius: 0 0 12px 12px;">
                            <p style="margin: 0 0 8px 0; color: ${EMAIL_COLORS.textMuted}; font-size: 12px;">AI Cost Guardian - Enterprise AI Usage Tracking</p>
                            <p style="margin: 8px 0; font-size: 12px;">
                                <a href="${process.env.NEXT_PUBLIC_APP_URL || 'https://aicostguardian.com'}/dashboard" style="color: ${EMAIL_COLORS.primary}; text-decoration: none; margin: 0 8px;">Dashboard</a> |
                                <a href="${process.env.NEXT_PUBLIC_APP_URL || 'https://aicostguardian.com'}/settings/notifications" style="color: ${EMAIL_COLORS.primary}; text-decoration: none; margin: 0 8px;">Settings</a> |
                                <a href="${process.env.NEXT_PUBLIC_APP_URL || 'https://aicostguardian.com'}/help" style="color: ${EMAIL_COLORS.primary}; text-decoration: none; margin: 0 8px;">Help</a>
                            </p>
                            <p style="margin: 12px 0 0 0; color: ${EMAIL_COLORS.textMuted}; font-size: 12px;">
                                You're receiving this because you have notifications enabled.
                                <a href="${process.env.NEXT_PUBLIC_APP_URL || 'https://aicostguardian.com'}/settings/notifications" style="color: ${EMAIL_COLORS.primary}; text-decoration: none;">Manage preferences</a>
                            </p>
                        </td>
                    </tr>

                </table>
            </td>
        </tr>
    </table>
</body>
</html>
  `.trim()
}

/**
 * Email-safe button component
 */
function emailButton(text: string, url: string): string {
  return `
    <table border="0" cellpadding="0" cellspacing="0" style="margin: 20px 0;">
        <tr>
            <td align="center" style="border-radius: 8px; background: linear-gradient(135deg, ${EMAIL_COLORS.primary} 0%, ${EMAIL_COLORS.primaryDark} 100%); box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                <a href="${url}" style="display: inline-block; padding: 14px 32px; color: #ffffff; text-decoration: none; font-weight: 600; font-size: 16px;">${text}</a>
            </td>
        </tr>
    </table>
  `
}

/**
 * Email-safe stat card (2-column grid)
 */
function emailStatGrid(stats: Array<{label: string, value: string, color?: string}>): string {
  const rows = []
  for (let i = 0; i < stats.length; i += 2) {
    const stat1 = stats[i]
    const stat2 = stats[i + 1]

    rows.push(`
      <tr>
        <td style="padding: 20px; background-color: ${EMAIL_COLORS.bgGray}; border: 2px solid ${EMAIL_COLORS.border}; border-radius: 8px; text-align: center; width: 48%;">
          <p style="margin: 0 0 8px 0; color: ${EMAIL_COLORS.textMuted}; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">${stat1.label}</p>
          <p style="margin: 0; color: ${stat1.color || EMAIL_COLORS.textDark}; font-size: 32px; font-weight: bold;">${stat1.value}</p>
        </td>
        ${stat2 ? `
        <td style="width: 4%;"></td>
        <td style="padding: 20px; background-color: ${EMAIL_COLORS.bgGray}; border: 2px solid ${EMAIL_COLORS.border}; border-radius: 8px; text-align: center; width: 48%;">
          <p style="margin: 0 0 8px 0; color: ${EMAIL_COLORS.textMuted}; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">${stat2.label}</p>
          <p style="margin: 0; color: ${stat2.color || EMAIL_COLORS.textDark}; font-size: 32px; font-weight: bold;">${stat2.value}</p>
        </td>
        ` : '<td style="width: 52%;"></td>'}
      </tr>
    `)
  }

  return `
    <table border="0" cellpadding="0" cellspacing="0" width="100%" style="margin: 20px 0;">
      ${rows.join('<tr><td colspan="3" style="height: 16px;"></td></tr>')}
    </table>
  `
}

/**
 * Email-safe alert box
 */
function emailAlertBox(content: string, type: 'success' | 'warning' | 'error' | 'critical' = 'warning'): string {
  const colors = {
    success: EMAIL_COLORS.success,
    warning: EMAIL_COLORS.warning,
    error: EMAIL_COLORS.error,
    critical: EMAIL_COLORS.critical
  }

  const bgColors = {
    success: '#ecfdf5',  // Green-50
    warning: '#fffbeb',  // Amber-50
    error: '#fef2f2',    // Red-50
    critical: '#fef2f2'  // Red-50
  }

  return `
    <table border="0" cellpadding="20" cellspacing="0" width="100%" style="margin: 24px 0; background-color: ${bgColors[type]}; border-left: 4px solid ${colors[type]}; border-radius: 8px; border: 1px solid ${EMAIL_COLORS.border};">
      <tr>
        <td>
          ${content}
        </td>
      </tr>
    </table>
  `
}

/**
 * Email Templates Service Class - V2 (Email-Safe)
 */
export class EmailTemplatesServiceV2 {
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
      select: { email: true, name: true }
    })

    if (!user?.email) throw new Error('User email not found')

    const content = `
      <h1 style="margin: 0 0 16px 0; color: ${EMAIL_COLORS.textDark}; font-size: 26px; font-weight: bold;">⚠️ Cost Threshold Warning</h1>
      <p style="margin: 16px 0; color: ${EMAIL_COLORS.textGray}; line-height: 1.6; font-size: 16px;">Hi <strong style="color: ${EMAIL_COLORS.textDark};">${user.name || 'there'}</strong>,</p>
      <p style="margin: 16px 0; color: ${EMAIL_COLORS.textGray}; line-height: 1.6; font-size: 16px;">Your AI usage costs are approaching the configured threshold.</p>

      ${emailAlertBox(`
        ${emailStatGrid([
          { label: 'Current Spend', value: `$${data.currentCost.toFixed(2)}`, color: EMAIL_COLORS.warning },
          { label: 'Threshold', value: `$${data.threshold.toFixed(2)}`, color: EMAIL_COLORS.textDark }
        ])}
        <p style="text-align: center; margin: 20px 0 0 0; color: ${EMAIL_COLORS.warning}; font-size: 20px; font-weight: bold;">${data.percentage}% of threshold reached</p>
      `, 'warning')}

      ${data.provider ? `<p style="margin: 16px 0; color: ${EMAIL_COLORS.textGray}; font-size: 16px;"><strong style="color: ${EMAIL_COLORS.textDark};">Provider:</strong> ${data.provider}</p>` : ''}
      <p style="margin: 16px 0; color: ${EMAIL_COLORS.textGray}; font-size: 16px;"><strong style="color: ${EMAIL_COLORS.textDark};">Time period:</strong> ${data.timeframe}</p>

      <p style="margin: 16px 0; color: ${EMAIL_COLORS.textGray}; line-height: 1.6; font-size: 16px;">Consider reviewing your usage or adjusting your budget limits to avoid unexpected costs.</p>

      <center>
        ${emailButton('View Usage Dashboard →', `${process.env.NEXT_PUBLIC_APP_URL}/usage`)}
      </center>
    `

    return resendEmailService.sendEmail({
      to: user.email,
      subject: `⚠️ Cost Alert: ${data.percentage}% of Budget Used`,
      html: emailSafeTemplate(content),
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
      <h1 style="margin: 0 0 16px 0; color: ${EMAIL_COLORS.critical}; font-size: 26px; font-weight: bold;">🚨 CRITICAL: Cost Threshold Alert</h1>
      <p style="margin: 16px 0; color: ${EMAIL_COLORS.textGray}; line-height: 1.6; font-size: 16px;">Hi <strong style="color: ${EMAIL_COLORS.textDark};">${user.name || 'there'}</strong>,</p>
      <p style="margin: 16px 0; color: ${EMAIL_COLORS.critical}; line-height: 1.6; font-size: 16px; font-weight: bold;">Immediate action required! Your AI costs are critically high.</p>

      ${emailAlertBox(`
        ${emailStatGrid([
          { label: 'Current Spend', value: `$${data.currentCost.toFixed(2)}`, color: EMAIL_COLORS.critical },
          { label: 'Threshold', value: `$${data.threshold.toFixed(2)}`, color: EMAIL_COLORS.textDark }
        ])}
        <p style="text-align: center; margin: 20px 0 0 0; color: ${EMAIL_COLORS.critical}; font-size: 22px; font-weight: bold;">${data.percentage}% of threshold reached</p>
      `, 'critical')}

      <h2 style="margin: 24px 0 12px 0; color: ${EMAIL_COLORS.textDark}; font-size: 20px;">Recommended Actions:</h2>
      <ul style="margin: 12px 0; padding-left: 20px; color: ${EMAIL_COLORS.textGray}; line-height: 1.8;">
        <li>Review recent API usage immediately</li>
        <li>Check for unusual activity or loops</li>
        <li>Consider pausing non-essential AI operations</li>
        <li>Increase budget if this usage is expected</li>
      </ul>

      <center>
        ${emailButton('Take Action Now →', `${process.env.NEXT_PUBLIC_APP_URL}/usage`)}
      </center>
    `

    return resendEmailService.sendEmail({
      to: user.email,
      subject: `🚨 CRITICAL: ${data.percentage}% of Budget Used - Action Required`,
      html: emailSafeTemplate(content),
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
      <h1 style="margin: 0 0 16px 0; color: ${EMAIL_COLORS.critical}; font-size: 26px; font-weight: bold;">🔴 Budget Exceeded</h1>
      <p style="margin: 16px 0; color: ${EMAIL_COLORS.textGray}; line-height: 1.6; font-size: 16px;">Hi <strong style="color: ${EMAIL_COLORS.textDark};">${user.name || 'there'}</strong>,</p>
      <p style="margin: 16px 0; color: ${EMAIL_COLORS.critical}; line-height: 1.6; font-size: 16px; font-weight: bold;">Your budget has been exceeded.</p>

      ${emailAlertBox(`
        ${emailStatGrid([
          { label: 'Current Spend', value: `$${data.currentCost.toFixed(2)}`, color: EMAIL_COLORS.critical },
          { label: 'Budget Limit', value: `$${data.threshold.toFixed(2)}`, color: EMAIL_COLORS.textDark }
        ])}
        <table border="0" cellpadding="20" cellspacing="0" width="100%" style="margin: 16px 0; background-color: ${EMAIL_COLORS.bgGray}; border-radius: 8px; text-align: center;">
          <tr>
            <td>
              <p style="margin: 0 0 8px 0; color: ${EMAIL_COLORS.textMuted}; font-size: 11px; text-transform: uppercase;">Overage Amount</p>
              <p style="margin: 0; color: ${EMAIL_COLORS.critical}; font-size: 32px; font-weight: bold;">+$${data.overage.toFixed(2)}</p>
            </td>
          </tr>
        </table>
      `, 'critical')}

      <h2 style="margin: 24px 0 12px 0; color: ${EMAIL_COLORS.textDark}; font-size: 20px;">What Happens Next?</h2>
      <ul style="margin: 12px 0; padding-left: 20px; color: ${EMAIL_COLORS.textGray}; line-height: 1.8;">
        <li>Your API usage will continue (no service interruption)</li>
        <li>All costs above budget will be tracked</li>
        <li>Review and adjust your budget in settings</li>
      </ul>

      <center>
        ${emailButton('Adjust Budget →', `${process.env.NEXT_PUBLIC_APP_URL}/settings/budgets`)}
      </center>
    `

    return resendEmailService.sendEmail({
      to: user.email,
      subject: `🔴 Budget Exceeded by $${data.overage.toFixed(2)}`,
      html: emailSafeTemplate(content),
      text: `Budget Exceeded: Current spend $${data.currentCost} exceeds your $${data.threshold} limit by $${data.overage}.`,
      tags: [
        { name: 'type', value: 'alert' },
        { name: 'category', value: 'budget_exceeded' },
        { name: 'severity', value: 'critical' }
      ]
    })
  }

  /**
   * Continue with remaining 18 templates...
   * (I'll add them all in the next edit for space)
   */
}

// Export the service
export const emailTemplatesServiceV2 = EmailTemplatesServiceV2
