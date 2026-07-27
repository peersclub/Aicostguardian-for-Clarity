import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export interface Co2CalculationInput {
  provider: string;
  model: string;
  promptTokens: number;
  completionTokens: number;
  dataCenter?: string;
}

export interface Co2Equivalents {
  trees: number;
  kmDriving: number;
  phoneCharges: number;
}

export interface Co2CalculationResult {
  energyConsumptionKwh: number;
  co2EmissionsGrams: number;
  co2SavedGrams: number;
  carbonIntensity: number;
  dataCenter: string;
  renewableEnergy: number;
  equivalents: Co2Equivalents;
}

export class Co2CalculationService {
  private static instance: Co2CalculationService;
  private benchmarkCache: Map<string, any> = new Map();
  private cacheExpiry = 60 * 60 * 1000; // 1 hour cache
  private lastCacheUpdate = 0;

  private constructor() {}

  public static getInstance(): Co2CalculationService {
    if (!Co2CalculationService.instance) {
      Co2CalculationService.instance = new Co2CalculationService();
    }
    return Co2CalculationService.instance;
  }

  /**
   * Calculate CO2 emissions for an AI query
   */
  async calculateCo2(input: Co2CalculationInput): Promise<Co2CalculationResult> {
    try {
      // Get benchmark data for the model
      const benchmark = await this.getBenchmark(input.provider, input.model, input.dataCenter);

      if (!benchmark) {
        // Return default values if no benchmark found
        console.warn(`No CO2 benchmark found for ${input.provider}/${input.model}`);
        return this.getDefaultResult();
      }

      // Calculate total tokens
      const totalTokens = input.promptTokens + input.completionTokens;

      // Calculate energy consumption (kWh)
      const energyKwh = (totalTokens / 1_000_000) * benchmark.energyPerMToken;

      // Calculate gross CO2 emissions (grams)
      const grossCo2Grams = energyKwh * benchmark.carbonIntensity * benchmark.pueRating;

      // Adjust for renewable energy
      const netCo2Grams = grossCo2Grams * (1 - benchmark.renewablePercent / 100);

      // Calculate CO2 saved vs baseline (GPT-4 as baseline)
      const baselineBenchmark = await this.getBenchmark('openai', 'gpt-4');
      let co2SavedGrams = 0;

      if (baselineBenchmark && benchmark.model !== 'gpt-4') {
        const baselineEnergyKwh = (totalTokens / 1_000_000) * baselineBenchmark.energyPerMToken;
        const baselineCo2 = baselineEnergyKwh * baselineBenchmark.carbonIntensity * baselineBenchmark.pueRating;
        const baselineNetCo2 = baselineCo2 * (1 - baselineBenchmark.renewablePercent / 100);
        co2SavedGrams = Math.max(0, baselineNetCo2 - netCo2Grams);
      }

      // Calculate equivalents
      const equivalents = this.convertToEquivalents(netCo2Grams);

      return {
        energyConsumptionKwh: energyKwh,
        co2EmissionsGrams: netCo2Grams,
        co2SavedGrams,
        carbonIntensity: benchmark.carbonIntensity,
        dataCenter: benchmark.dataCenter,
        renewableEnergy: benchmark.renewablePercent,
        equivalents,
      };
    } catch (error) {
      console.error('Error calculating CO2:', error);
      return this.getDefaultResult();
    }
  }

  /**
   * Get benchmark data for a model
   */
  async getBenchmark(provider: string, model: string, dataCenter?: string): Promise<any> {
    const cacheKey = `${provider}:${model}:${dataCenter || 'default'}`;

    // Check cache
    if (this.benchmarkCache.has(cacheKey) && Date.now() - this.lastCacheUpdate < this.cacheExpiry) {
      return this.benchmarkCache.get(cacheKey);
    }

    try {
      // Try to find exact match with data center
      let benchmark = await prisma.co2Benchmark.findFirst({
        where: {
          provider,
          model,
          ...(dataCenter ? { dataCenter } : {}),
        },
      });

      // If no exact match, find any benchmark for this model
      if (!benchmark) {
        benchmark = await prisma.co2Benchmark.findFirst({
          where: {
            provider,
            model,
          },
        });
      }

      // If still no match, try to find a similar model from the same provider
      if (!benchmark) {
        benchmark = await prisma.co2Benchmark.findFirst({
          where: {
            provider,
          },
          orderBy: {
            energyPerMToken: 'asc', // Use most efficient as fallback
          },
        });
      }

      if (benchmark) {
        this.benchmarkCache.set(cacheKey, benchmark);
        this.lastCacheUpdate = Date.now();
      }

      return benchmark;
    } catch (error) {
      console.error('Error fetching CO2 benchmark:', error);
      return null;
    }
  }

  /**
   * Calculate CO2 saved vs baseline model
   */
  async calculateSavings(
    currentResult: Co2CalculationResult,
    baselineResult: Co2CalculationResult
  ): Promise<number> {
    return Math.max(0, baselineResult.co2EmissionsGrams - currentResult.co2EmissionsGrams);
  }

  /**
   * Convert CO2 grams to real-world equivalents
   */
  convertToEquivalents(co2Grams: number): Co2Equivalents {
    return {
      // 1 tree absorbs ~21.77kg CO2 per year
      // Daily absorption: 21770g / 365 = 59.6g per day
      trees: co2Grams / 59.6,

      // Average car emits ~120g CO2 per km
      kmDriving: co2Grams / 120,

      // Smartphone charge ~8g CO2
      phoneCharges: co2Grams / 8,
    };
  }

  /**
   * Get yearly CO2 offset in trees
   */
  getYearlyTreeOffset(co2Grams: number): number {
    // 1 tree absorbs ~21.77kg CO2 per year
    return co2Grams / 21770;
  }

  /**
   * Get default result when no benchmark is available
   */
  private getDefaultResult(): Co2CalculationResult {
    return {
      energyConsumptionKwh: 0,
      co2EmissionsGrams: 0,
      co2SavedGrams: 0,
      carbonIntensity: 385, // US average
      dataCenter: 'unknown',
      renewableEnergy: 0,
      equivalents: {
        trees: 0,
        kmDriving: 0,
        phoneCharges: 0,
      },
    };
  }

  /**
   * Get CO2 intensity color based on emissions
   */
  getCo2IntensityColor(co2Grams: number): 'green' | 'yellow' | 'red' {
    if (co2Grams < 10) return 'green';
    if (co2Grams < 50) return 'yellow';
    return 'red';
  }

  /**
   * Format CO2 value for display
   */
  formatCo2(co2Grams: number): string {
    if (co2Grams < 1) {
      return `${(co2Grams * 1000).toFixed(1)}mg`;
    } else if (co2Grams < 1000) {
      return `${co2Grams.toFixed(1)}g`;
    } else {
      return `${(co2Grams / 1000).toFixed(2)}kg`;
    }
  }

  /**
   * Get eco-friendly model recommendation
   */
  async getEcoFriendlyAlternative(
    currentProvider: string,
    currentModel: string,
    taskComplexity: 'simple' | 'medium' | 'complex'
  ): Promise<{ provider: string; model: string; savings: number } | null> {
    try {
      // Define model categories by complexity
      const modelsByComplexity = {
        simple: ['claude-3-haiku-20240307', 'gemini-1.5-flash', 'gpt-3.5-turbo', 'mistral-small'],
        medium: ['claude-3-sonnet-20240229', 'gemini-pro', 'gpt-4o-mini', 'mistral-medium'],
        complex: ['claude-3-opus-20240229', 'gpt-4', 'gemini-1.5-pro', 'grok-2'],
      };

      const recommendedModels = modelsByComplexity[taskComplexity];

      // Get current model's benchmark
      const currentBenchmark = await this.getBenchmark(currentProvider, currentModel);
      if (!currentBenchmark) return null;

      // Find the most eco-friendly alternative
      let bestAlternative = null;
      let maxSavings = 0;

      for (const modelName of recommendedModels) {
        // Find benchmark for this model
        const benchmark = await prisma.co2Benchmark.findFirst({
          where: {
            model: modelName,
          },
        });

        if (benchmark && benchmark.model !== currentModel) {
          // Calculate potential CO2 emissions for 1M tokens
          const currentCo2 = currentBenchmark.energyPerMToken *
            currentBenchmark.carbonIntensity *
            currentBenchmark.pueRating *
            (1 - currentBenchmark.renewablePercent / 100);

          const alternativeCo2 = benchmark.energyPerMToken *
            benchmark.carbonIntensity *
            benchmark.pueRating *
            (1 - benchmark.renewablePercent / 100);

          const savings = currentCo2 - alternativeCo2;

          if (savings > maxSavings) {
            maxSavings = savings;
            bestAlternative = {
              provider: benchmark.provider,
              model: benchmark.model,
              savings: (savings / currentCo2) * 100, // Percentage savings
            };
          }
        }
      }

      return bestAlternative;
    } catch (error) {
      console.error('Error finding eco-friendly alternative:', error);
      return null;
    }
  }
}

// Export singleton instance
export const co2CalculationService = Co2CalculationService.getInstance();