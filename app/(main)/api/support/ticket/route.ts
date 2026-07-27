import { NextRequest, NextResponse } from 'next/server'
import { SupportTicket } from '@/lib/tutorials/types'

export const dynamic = 'force-dynamic'

// POST - Create a support ticket
export async function POST(request: NextRequest) {
    try {
        const body: SupportTicket = await request.json()

        // Validate required fields
        if (!body.name || !body.email || !body.subject || !body.message) {
            return NextResponse.json(
                { error: 'Missing required fields' },
                { status: 400 }
            )
        }

        // Prepare ticket data
        const ticketData = {
            name: body.name,
            email: body.email,
            subject: body.subject,
            message: body.message,
            feature: body.feature,
            faqId: body.faqId,
            priority: body.priority || 'medium',
            createdAt: new Date().toISOString(),
        }

        // Try Freshdesk first, fallback to email-only
        let freshdeskTicketId: string | null = null

        if (process.env.FRESHDESK_API_KEY && process.env.FRESHDESK_DOMAIN) {
            try {
                freshdeskTicketId = await createFreshdeskTicket(ticketData)
            } catch (error) {
                console.error('Freshdesk ticket creation failed:', error)
                // Continue to email notification
            }
        }

        // Send email notification to victor@aicostguardian.com
        await sendEmailNotification(ticketData, freshdeskTicketId)

        return NextResponse.json({
            success: true,
            message: 'Ticket submitted successfully',
            ticketId: freshdeskTicketId,
        })
    } catch (error) {
        console.error('Error creating support ticket:', error)
        return NextResponse.json(
            { error: 'Failed to create ticket' },
            { status: 500 }
        )
    }
}

// Create Freshdesk ticket
async function createFreshdeskTicket(ticketData: any): Promise<string> {
    const apiKey = process.env.FRESHDESK_API_KEY
    const domain = process.env.FRESHDESK_DOMAIN

    if (!apiKey || !domain) {
        throw new Error('Freshdesk not configured')
    }

    // Map priority to Freshdesk values (1=low, 2=medium, 3=high, 4=urgent)
    const priorityMap: Record<string, number> = {
        low: 1,
        medium: 2,
        high: 3,
    }

    const freshdeskPayload = {
        name: ticketData.name,
        email: ticketData.email,
        subject: ticketData.subject,
        description: buildTicketDescription(ticketData),
        priority: priorityMap[ticketData.priority] || 2,
        status: 2, // Open
        source: 2, // Portal
        custom_fields: {
            cf_feature: ticketData.feature,
            cf_faq_id: ticketData.faqId || null,
        },
    }

    const response = await fetch(`https://${domain}.freshdesk.com/api/v2/tickets`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Basic ${Buffer.from(`${apiKey}:X`).toString('base64')}`,
        },
        body: JSON.stringify(freshdeskPayload),
    })

    if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`Freshdesk API error: ${response.status} - ${errorText}`)
    }

    const result = await response.json()
    return result.id?.toString() || null
}

// Send email notification
async function sendEmailNotification(ticketData: any, freshdeskTicketId: string | null) {
    // Use existing email service or Resend
    const emailEndpoint = process.env.RESEND_API_KEY
        ? 'https://api.resend.com/emails'
        : null

    if (!emailEndpoint) {
        // Log ticket data if no email service configured
        console.log('=== SUPPORT TICKET RECEIVED ===')
        console.log(JSON.stringify(ticketData, null, 2))
        console.log('================================')
        return
    }

    const emailBody = `
New Support Ticket Received

${freshdeskTicketId ? `Freshdesk Ticket ID: #${freshdeskTicketId}` : 'Note: Freshdesk integration not configured'}

---

From: ${ticketData.name} <${ticketData.email}>
Priority: ${ticketData.priority.toUpperCase()}
Feature: ${ticketData.feature}
${ticketData.faqId ? `Related FAQ: ${ticketData.faqId}` : ''}

Subject: ${ticketData.subject}

Message:
${ticketData.message}

---

Submitted at: ${ticketData.createdAt}
  `.trim()

    try {
        const response = await fetch(emailEndpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
            },
            body: JSON.stringify({
                from: 'AI Cost Guardian <noreply@aicostguardian.com>',
                to: 'victor@aicostguardian.com',
                subject: `[Support Ticket] ${ticketData.subject} - ${ticketData.priority.toUpperCase()}`,
                text: emailBody,
            }),
        })

        if (!response.ok) {
            console.error('Email notification failed:', await response.text())
        }
    } catch (error) {
        console.error('Email notification error:', error)
    }
}

// Build ticket description with context
function buildTicketDescription(ticketData: any): string {
    return `
<p><strong>Message from user:</strong></p>
<p>${ticketData.message.replace(/\n/g, '<br>')}</p>

<hr>

<p><strong>Context:</strong></p>
<ul>
  <li>Feature/Tutorial: ${ticketData.feature}</li>
  ${ticketData.faqId ? `<li>Related FAQ ID: ${ticketData.faqId}</li>` : ''}
  <li>Submitted at: ${ticketData.createdAt}</li>
</ul>
  `.trim()
}
