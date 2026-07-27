import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Based on research from ML CO2 Impact, provider documentation, and industry estimates
const co2Benchmarks = [
  // OpenAI Models
  {
    provider: 'openai',
    model: 'gpt-4',
    energyPerMToken: 0.2, // kWh per 1M tokens (estimated for 1.7T params)
    carbonIntensity: 385, // US average gCO2/kWh
    dataCenter: 'us-east',
    pueRating: 1.2, // Azure data center efficiency
    renewablePercent: 60,
    source: 'estimated'
  },
  {
    provider: 'openai',
    model: 'gpt-4-turbo',
    energyPerMToken: 0.18,
    carbonIntensity: 385,
    dataCenter: 'us-east',
    pueRating: 1.2,
    renewablePercent: 60,
    source: 'estimated'
  },
  {
    provider: 'openai',
    model: 'gpt-3.5-turbo',
    energyPerMToken: 0.065, // Lower energy for smaller model
    carbonIntensity: 385,
    dataCenter: 'us-east',
    pueRating: 1.2,
    renewablePercent: 60,
    source: 'estimated'
  },
  {
    provider: 'openai',
    model: 'gpt-4o',
    energyPerMToken: 0.15,
    carbonIntensity: 385,
    dataCenter: 'us-east',
    pueRating: 1.2,
    renewablePercent: 60,
    source: 'estimated'
  },
  {
    provider: 'openai',
    model: 'gpt-4o-mini',
    energyPerMToken: 0.08,
    carbonIntensity: 385,
    dataCenter: 'us-east',
    pueRating: 1.2,
    renewablePercent: 60,
    source: 'estimated'
  },

  // Anthropic Claude Models
  {
    provider: 'anthropic',
    model: 'claude-3-opus-20240229',
    energyPerMToken: 0.14, // Estimated for ~500B params
    carbonIntensity: 220, // US West (cleaner grid)
    dataCenter: 'us-west',
    pueRating: 1.1,
    renewablePercent: 85,
    source: 'estimated'
  },
  {
    provider: 'anthropic',
    model: 'claude-3-sonnet-20240229',
    energyPerMToken: 0.075, // Estimated for ~200B params
    carbonIntensity: 220,
    dataCenter: 'us-west',
    pueRating: 1.1,
    renewablePercent: 85,
    source: 'estimated'
  },
  {
    provider: 'anthropic',
    model: 'claude-3-haiku-20240307',
    energyPerMToken: 0.03, // Estimated for ~50B params
    carbonIntensity: 220,
    dataCenter: 'us-west',
    pueRating: 1.1,
    renewablePercent: 85,
    source: 'estimated'
  },
  {
    provider: 'anthropic',
    model: 'claude-3.5-sonnet',
    energyPerMToken: 0.09,
    carbonIntensity: 220,
    dataCenter: 'us-west',
    pueRating: 1.1,
    renewablePercent: 85,
    source: 'estimated'
  },

  // Google Gemini Models
  {
    provider: 'google',
    model: 'gemini-pro',
    energyPerMToken: 0.115, // Estimated for ~540B params
    carbonIntensity: 220, // Google's carbon-neutral operations
    dataCenter: 'global',
    pueRating: 1.1,
    renewablePercent: 100, // Google claims 100% renewable
    source: 'provider'
  },
  {
    provider: 'google',
    model: 'gemini-1.5-pro',
    energyPerMToken: 0.12,
    carbonIntensity: 220,
    dataCenter: 'global',
    pueRating: 1.1,
    renewablePercent: 100,
    source: 'provider'
  },
  {
    provider: 'google',
    model: 'gemini-1.5-flash',
    energyPerMToken: 0.045, // Optimized for efficiency
    carbonIntensity: 220,
    dataCenter: 'global',
    pueRating: 1.1,
    renewablePercent: 100,
    source: 'provider'
  },

  // xAI Grok Models
  {
    provider: 'xai',
    model: 'grok-2',
    energyPerMToken: 0.1, // Estimated for ~300B params
    carbonIntensity: 385, // US average
    dataCenter: 'us-central',
    pueRating: 1.3, // Custom DC, less efficient
    renewablePercent: 50,
    source: 'estimated'
  },
  {
    provider: 'xai',
    model: 'grok-2-mini',
    energyPerMToken: 0.06,
    carbonIntensity: 385,
    dataCenter: 'us-central',
    pueRating: 1.3,
    renewablePercent: 50,
    source: 'estimated'
  },

  // Perplexity Models
  {
    provider: 'perplexity',
    model: 'llama-3-sonar-large',
    energyPerMToken: 0.08,
    carbonIntensity: 300, // Multi-cloud average
    dataCenter: 'multi-region',
    pueRating: 1.2,
    renewablePercent: 70,
    source: 'estimated'
  },
  {
    provider: 'perplexity',
    model: 'llama-3-sonar-small',
    energyPerMToken: 0.04,
    carbonIntensity: 300,
    dataCenter: 'multi-region',
    pueRating: 1.2,
    renewablePercent: 70,
    source: 'estimated'
  },

  // Cohere Models
  {
    provider: 'cohere',
    model: 'command-r-plus',
    energyPerMToken: 0.1,
    carbonIntensity: 385,
    dataCenter: 'us-east',
    pueRating: 1.2,
    renewablePercent: 60,
    source: 'estimated'
  },
  {
    provider: 'cohere',
    model: 'command-r',
    energyPerMToken: 0.07,
    carbonIntensity: 385,
    dataCenter: 'us-east',
    pueRating: 1.2,
    renewablePercent: 60,
    source: 'estimated'
  },

  // Mistral Models
  {
    provider: 'mistral',
    model: 'mistral-large',
    energyPerMToken: 0.07, // Estimated for ~175B params
    carbonIntensity: 300, // EU average
    dataCenter: 'eu-west',
    pueRating: 1.15,
    renewablePercent: 75,
    source: 'estimated'
  },
  {
    provider: 'mistral',
    model: 'mistral-medium',
    energyPerMToken: 0.05,
    carbonIntensity: 300,
    dataCenter: 'eu-west',
    pueRating: 1.15,
    renewablePercent: 75,
    source: 'estimated'
  },
  {
    provider: 'mistral',
    model: 'mistral-small',
    energyPerMToken: 0.03,
    carbonIntensity: 300,
    dataCenter: 'eu-west',
    pueRating: 1.15,
    renewablePercent: 75,
    source: 'estimated'
  },
];

export async function seedCo2Benchmarks() {
  console.log('🌱 Seeding CO2 benchmark data...');

  for (const benchmark of co2Benchmarks) {
    try {
      await prisma.co2Benchmark.upsert({
        where: {
          provider_model_dataCenter: {
            provider: benchmark.provider,
            model: benchmark.model,
            dataCenter: benchmark.dataCenter,
          },
        },
        update: benchmark,
        create: benchmark,
      });
      console.log(`✅ Added benchmark for ${benchmark.provider}/${benchmark.model}`);
    } catch (error) {
      console.error(`❌ Failed to add benchmark for ${benchmark.provider}/${benchmark.model}:`, error);
    }
  }

  console.log('✨ CO2 benchmark seeding completed!');
}

// Run if called directly
if (require.main === module) {
  seedCo2Benchmarks()
    .then(() => prisma.$disconnect())
    .catch(async (e) => {
      console.error(e);
      await prisma.$disconnect();
      process.exit(1);
    });
}