import crypto from 'crypto';

/**
 * Generates an HMAC-SHA256 signature for a webhook payload.
 * 
 * @param payload The JSON payload to sign
 * @param secret The webhook secret
 * @returns The hex-encoded signature
 */
export function generateSignature(payload: any, secret: string): string {
    const data = typeof payload === 'string' ? payload : JSON.stringify(payload);
    return crypto
        .createHmac('sha256', secret)
        .update(data)
        .digest('hex');
}

/**
 * Verifies a webhook signature.
 * 
 * @param payload The JSON payload
 * @param signature The signature from the X-Signature header
 * @param secret The webhook secret
 * @returns True if valid
 */
export function verifySignature(payload: any, signature: string, secret: string): boolean {
    const expected = generateSignature(payload, secret);
    return crypto.timingSafeEqual(
        Buffer.from(signature),
        Buffer.from(expected)
    );
}
