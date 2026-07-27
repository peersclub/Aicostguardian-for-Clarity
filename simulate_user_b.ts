
import { loadEnvConfig } from '@next/env';
import { getPusherServer } from './lib/pusher-config';

// Load environment variables from .env.local
const projectDir = process.cwd();
loadEnvConfig(projectDir);

const args = process.argv.slice(2);
const threadId = args[0];
const action = args[1]; // 'typing', 'stop-typing', 'toggle-absorber-on', 'toggle-absorber-off'

if (!threadId || !action) {
    console.error('Usage: tsx simulate_user_b.ts <threadId> <action>');
    process.exit(1);
}

async function main() {
    const pusher = getPusherServer();
    if (!pusher) {
        console.error('Pusher not configured');
        process.exit(1);
    }

    const channelName = `presence-thread-${threadId}`;
    const userId = 'user-b-simulated';
    const userName = 'Simulated User B';

    console.log(`Simulating ${action} for thread ${threadId} on channel ${channelName}`);

    try {
        if (action === 'typing') {
            await pusher.trigger(channelName, 'client-typing-start', {
                userId,
                userName,
            });
            console.log('Triggered client-typing-start');
        } else if (action === 'stop-typing') {
            await pusher.trigger(channelName, 'client-typing-stop', {
                userId,
            });
            console.log('Triggered client-typing-stop');
        } else if (action === 'toggle-absorber-on' || action === 'toggle-absorber-off') {
            const enabled = action === 'toggle-absorber-on';
            // We need to call the API endpoint
            // Assuming localhost:3000
            const response = await fetch(`http://localhost:3000/api/aioptimise/threads/${threadId}/absorber`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    // We might need to mock authentication if the API requires it.
                    // If the API checks session, this fetch might fail without a session cookie.
                    // However, for testing, maybe we can bypass or use a mock session if possible?
                    // Or we can just update the DB directly if we have access (Prisma).
                    // But the client listens to Pusher events for absorber mode updates?
                    // Let's check client-enhanced.tsx again.
                },
                body: JSON.stringify({ absorberMode: enabled }),
            });

            if (response.ok) {
                console.log(`Toggled absorber mode to ${enabled}`);
            } else {
                console.error('Failed to toggle absorber mode via API:', await response.text());
                // Fallback: Trigger the event manually if API fails (e.g. due to auth)
                // The client listens for 'thread:updated' or similar?
                // Let's check what event the client listens to for absorber mode.
            }
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

main();
