import { PrismaClient } from '@prisma/client';
import { apiKeyService } from '@/lib/core/api-key.service';

const prisma = new PrismaClient();

interface UsageRecord {
  provider: string;
  model: string;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  cost: number;
  timestamp: Date;
  metadata?: any;
}

interface ProviderSyncResult {
  provider: string;
  success: boolean;
  recordsAdded: number;
  error?: string;
  message?: string;
}

export class UsageFetchService {

  /**
   * Fetch usage data from OpenAI using the new Costs API (Dec 2024)
   * Requires API key with api.usage.read scope
   * Endpoint: GET /v1/organization/costs
   */
  async fetchOpenAIUsage(apiKey: string, startDate: Date, endDate: Date): Promise<{ records: UsageRecord[], error?: string }> {
    const records: UsageRecord[] = [];

    try {
      // OpenAI Costs API (new as of Dec 2024)
      // https://platform.openai.com/docs/api-reference/organization/costs
      const startTime = Math.floor(startDate.getTime() / 1000);
      const endTime = Math.floor(endDate.getTime() / 1000);

      const costsUrl = `https://api.openai.com/v1/organization/costs?start_time=${startTime}&end_time=${endTime}&bucket_width=1d&group_by[]=model`;

      console.log('🔄 Fetching OpenAI usage from Costs API...');

      const response = await fetch(costsUrl, {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errorMessage = errorData.error?.message || response.statusText;

        // Check if it's a permission issue
        if (response.status === 403 || response.status === 401) {
          return {
            records,
            error: `OpenAI: API key needs 'api.usage.read' permission. Go to platform.openai.com → API Keys → Edit permissions.`
          };
        }

        console.error('OpenAI Costs API error:', errorMessage);
        return { records, error: `OpenAI: ${errorMessage}` };
      }

      const data = await response.json();

      // Process the costs data
      if (data.data && Array.isArray(data.data)) {
        for (const bucket of data.data) {
          // Each bucket contains results grouped by model
          if (bucket.results && Array.isArray(bucket.results)) {
            for (const result of bucket.results) {
              const model = result.model || 'unknown';
              const inputTokens = result.input_tokens || 0;
              const outputTokens = result.output_tokens || 0;
              const cost = result.amount?.value || 0;

              if (inputTokens > 0 || outputTokens > 0 || cost > 0) {
                records.push({
                  provider: 'openai',
                  model: model,
                  promptTokens: inputTokens,
                  completionTokens: outputTokens,
                  totalTokens: inputTokens + outputTokens,
                  cost: cost,
                  timestamp: new Date(bucket.start_time * 1000),
                  metadata: {
                    numRequests: result.num_model_requests || 0,
                    bucket: bucket.start_time
                  }
                });
              }
            }
          }
        }
      }

      console.log(`✅ Fetched ${records.length} OpenAI usage records`);
      return { records };

    } catch (error) {
      console.error('Error fetching OpenAI usage:', error);
      return { records, error: `OpenAI: ${(error as Error).message}` };
    }
  }

  /**
   * Fetch usage data from Anthropic (Claude) using Admin API
   * Requires ADMIN API key (different from regular API key)
   * Endpoint: GET /v1/organizations/usage_report/messages
   */
  async fetchClaudeUsage(apiKey: string, startDate: Date, endDate: Date): Promise<{ records: UsageRecord[], error?: string }> {
    const records: UsageRecord[] = [];

    try {
      // Anthropic Usage & Cost Admin API
      // Note: This requires an Admin API key, not a regular API key
      const startDateStr = startDate.toISOString().split('T')[0];
      const endDateStr = endDate.toISOString().split('T')[0];

      console.log('🔄 Fetching Anthropic usage from Admin API...');

      const usageUrl = `https://api.anthropic.com/v1/organizations/usage_report/messages?start_date=${startDateStr}&end_date=${endDateStr}`;

      const response = await fetch(usageUrl, {
        headers: {
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));

        if (response.status === 403 || response.status === 401) {
          return {
            records,
            error: `Anthropic: Usage API requires an Admin API key. Generate one at console.anthropic.com → Settings → Admin API Keys.`
          };
        }

        return { records, error: `Anthropic: ${errorData.error?.message || response.statusText}` };
      }

      const data = await response.json();

      // Process usage data
      if (data.data && Array.isArray(data.data)) {
        for (const item of data.data) {
          records.push({
            provider: 'claude',
            model: item.model || 'claude-3',
            promptTokens: item.input_tokens || 0,
            completionTokens: item.output_tokens || 0,
            totalTokens: (item.input_tokens || 0) + (item.output_tokens || 0),
            cost: item.cost_usd || 0,
            timestamp: new Date(item.date || Date.now()),
            metadata: {
              apiKeyId: item.api_key_id,
              requests: item.request_count || 0
            }
          });
        }
      }

      console.log(`✅ Fetched ${records.length} Anthropic usage records`);
      return { records };

    } catch (error) {
      console.error('Error fetching Claude usage:', error);
      return { records, error: `Anthropic: ${(error as Error).message}` };
    }
  }

  /**
   * Fetch usage data from Google (Gemini)
   * Note: Gemini API doesn't have a direct usage endpoint - usage is tracked via Google Cloud Billing
   * For API keys, we can only verify the key works
   */
  async fetchGeminiUsage(apiKey: string, startDate: Date, endDate: Date): Promise<{ records: UsageRecord[], error?: string }> {
    const records: UsageRecord[] = [];

    try {
      console.log('🔄 Checking Gemini API status...');

      // Gemini doesn't have a public usage API
      // We can only verify the key is valid by calling the models endpoint
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1/models?key=${apiKey}`
      );

      if (!response.ok) {
        return {
          records,
          error: 'Gemini: API key invalid or expired'
        };
      }

      // Key is valid but no usage data available via API
      // Usage must be tracked via Google Cloud Console or when making actual API calls
      console.log('⚠️ Gemini: No usage API available. Track usage via Google Cloud Console.');

      return {
        records,
        error: 'Gemini: Usage data requires Google Cloud Console. API validated successfully.'
      };

    } catch (error) {
      console.error('Error checking Gemini API:', error);
      return { records, error: `Gemini: ${(error as Error).message}` };
    }
  }

  /**
   * Fetch usage data from X.AI (Grok)
   * Note: Grok API doesn't expose a public usage endpoint yet
   * Usage is tracked via console.x.ai
   */
  async fetchGrokUsage(apiKey: string, startDate: Date, endDate: Date): Promise<{ records: UsageRecord[], error?: string }> {
    const records: UsageRecord[] = [];

    try {
      console.log('🔄 Checking Grok API status...');

      // Grok doesn't have a public usage API
      // Verify the key works by checking models
      const response = await fetch('https://api.x.ai/v1/models', {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        return {
          records,
          error: 'Grok: API key invalid or expired'
        };
      }

      console.log('⚠️ Grok: No usage API available. Track usage via console.x.ai');

      return {
        records,
        error: 'Grok: Usage data requires xAI Console (console.x.ai). API validated successfully.'
      };

    } catch (error) {
      console.error('Error checking Grok API:', error);
      return { records, error: `Grok: ${(error as Error).message}` };
    }
  }

  /**
   * Main method to fetch and sync usage data for all providers
   */
  async backfillUsageData(userId: string, organizationId: string): Promise<{
    success: boolean;
    recordsAdded: number;
    errors: string[];
    providerResults: ProviderSyncResult[];
  }> {
    const errors: string[] = [];
    const providerResults: ProviderSyncResult[] = [];
    let totalRecordsAdded = 0;

    console.log('🔄 Starting usage data sync from AI providers...');

    // Get all API keys for the organization
    const apiKeys = await prisma.apiKey.findMany({
      where: { organizationId },
      select: { provider: true, encryptedKey: true }
    });

    // Set date range (last 30 days)
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 30);

    for (const keyInfo of apiKeys) {
      try {
        // Get decrypted API key
        const apiKey = await apiKeyService.getApiKey(userId, keyInfo.provider as any, organizationId);

        if (!apiKey) {
          providerResults.push({
            provider: keyInfo.provider,
            success: false,
            recordsAdded: 0,
            error: 'No API key found'
          });
          continue;
        }

        console.log(`\n📡 Syncing ${keyInfo.provider}...`);

        let result: { records: UsageRecord[], error?: string };

        switch (keyInfo.provider.toLowerCase()) {
          case 'openai':
            result = await this.fetchOpenAIUsage(apiKey, startDate, endDate);
            break;
          case 'claude':
          case 'anthropic':
            result = await this.fetchClaudeUsage(apiKey, startDate, endDate);
            break;
          case 'gemini':
          case 'google':
            result = await this.fetchGeminiUsage(apiKey, startDate, endDate);
            break;
          case 'grok':
          case 'xai':
            result = await this.fetchGrokUsage(apiKey, startDate, endDate);
            break;
          default:
            result = { records: [], error: `Unknown provider: ${keyInfo.provider}` };
        }

        // Store fetched records in database
        let recordsAdded = 0;
        for (const record of result.records) {
          try {
            // Check for duplicate before inserting
            const existing = await prisma.usageLog.findFirst({
              where: {
                organizationId,
                provider: record.provider,
                model: record.model,
                timestamp: record.timestamp
              }
            });

            if (!existing) {
              await prisma.usageLog.create({
                data: {
                  provider: record.provider,
                  model: record.model,
                  promptTokens: record.promptTokens,
                  completionTokens: record.completionTokens,
                  totalTokens: record.totalTokens,
                  cost: record.cost,
                  timestamp: record.timestamp,
                  metadata: record.metadata,
                  userId,
                  organizationId
                }
              });
              recordsAdded++;
              totalRecordsAdded++;
            }
          } catch (dbError) {
            console.error(`Failed to save usage record:`, dbError);
          }
        }

        providerResults.push({
          provider: keyInfo.provider,
          success: result.records.length > 0 || !result.error?.includes('invalid'),
          recordsAdded,
          error: result.error,
          message: result.records.length > 0
            ? `Synced ${recordsAdded} new records`
            : result.error
        });

        if (result.error && !result.error.includes('validated successfully')) {
          errors.push(result.error);
        }

      } catch (error) {
        console.error(`Error processing ${keyInfo.provider}:`, error);
        const errorMsg = `${keyInfo.provider}: ${(error as Error).message}`;
        errors.push(errorMsg);
        providerResults.push({
          provider: keyInfo.provider,
          success: false,
          recordsAdded: 0,
          error: errorMsg
        });
      }
    }

    console.log(`\n✅ Sync complete. Added ${totalRecordsAdded} records.`);

    return {
      success: totalRecordsAdded > 0 || errors.length === 0,
      recordsAdded: totalRecordsAdded,
      errors,
      providerResults
    };
  }
}

export const usageFetchService = new UsageFetchService();