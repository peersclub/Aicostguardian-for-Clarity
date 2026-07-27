
import { apiKeyManager } from '../lib/core/api-key-manager';
import { apiKeyService } from '../lib/core/api-key.service';
import { prisma } from '../lib/prisma';

async function verifyApiKeySystem() {
    console.log('Starting API Key System Verification...');

    try {
        // 1. Check if legacy file is gone
        try {
            const legacy = require('../lib/api-key-manager');
            if (legacy && legacy.apiKeyManager && legacy.apiKeyManager.getInstance) {
                console.error('❌ Legacy api-key-manager.ts still exists and is loadable!');
            } else {
                console.log('✅ Legacy api-key-manager.ts seems to be removed or replaced.');
            }
        } catch (e) {
            console.log('✅ Legacy api-key-manager.ts is correctly removed (module not found).');
        }

        // 2. Verify Core Services are loadable
        if (apiKeyManager && apiKeyService) {
            console.log('✅ Core services (ApiKeyManager, ApiKeyService) loaded successfully.');
        } else {
            console.error('❌ Failed to load core services.');
        }

        // 3. Check Database Connection
        const userCount = await prisma.user.count();
        console.log(`✅ Database connected. Found ${userCount} users.`);

        // 4. Simulate Key Validation (Mock)
        console.log('ℹ️ Skipping actual key validation to avoid external calls in this script.');

        console.log('Verification Complete.');
    } catch (error) {
        console.error('❌ Verification failed with error:', error);
    } finally {
        await prisma.$disconnect();
    }
}

verifyApiKeySystem();
