import { prisma } from '@/lib/prisma';
import { generateSignature } from './signature';

interface WebhookEvent {
    event: string;
    payload: any;
    organizationId: string;
}

/**
 * Dispatches a webhook event to all installed integrations in an organization.
 */
export async function dispatchWebhook(eventData: WebhookEvent) {
    const { event, payload, organizationId } = eventData;

    // Find all integrations installed in this organization that have a webhook URL
    const installs = await prisma.integrationInstall.findMany({
        where: {
            organizationId,
            isEnabled: true,
            integration: {
                webhookUrl: { not: null },
            },
        },
        include: {
            integration: true,
        },
    });

    if (installs.length === 0) {
        return;
    }

    // Dispatch to each integration
    const promises = installs.map(async (install) => {
        const integration = install.integration;
        if (!integration.webhookUrl) return;

        return sendWebhook({
            integrationId: integration.id,
            url: integration.webhookUrl,
            secret: integration.webhookSecret,
            event,
            payload,
        });
    });

    await Promise.allSettled(promises);
}

/**
 * Sends a single webhook request and logs it.
 */
export async function sendWebhook({
    integrationId,
    url,
    secret,
    event,
    payload,
}: {
    integrationId: string;
    url: string;
    secret: string | null;
    event: string;
    payload: any;
}) {
    const startTime = Date.now();
    let status = 0;
    let success = false;
    let responseBody = '';
    let error = null;

    try {
        const headers: Record<string, string> = {
            'Content-Type': 'application/json',
            'X-Event-Type': event,
            'User-Agent': 'AICostGuardian-Webhook/1.0',
        };

        if (secret) {
            headers['X-Signature'] = generateSignature(payload, secret);
        }

        const response = await fetch(url, {
            method: 'POST',
            headers,
            body: JSON.stringify(payload),
        });

        status = response.status;
        success = response.ok;

        try {
            responseBody = await response.text();
        } catch (e) {
            responseBody = '[No Content]';
        }

    } catch (err: any) {
        error = err;
        status = 0;
        success = false;
        responseBody = err.message || 'Network Error';
    }

    const durationMs = Date.now() - startTime;

    // Log delivery
    await prisma.webhookDelivery.create({
        data: {
            integrationId,
            event,
            url,
            payload,
            status,
            success,
            requestHeaders: {}, // We could log headers if needed
            responseBody: responseBody.substring(0, 5000), // Truncate if too long
            durationMs,
        },
    });

    return { success, status };
}
