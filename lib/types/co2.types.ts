// CO2 Tracking Type Definitions

export interface Co2Stats {
  totalCo2Grams: number;
  totalEnergyKwh: number;
  co2SavedGrams: number;
  queryCount: number;
  tokenCount: number;
  period: 'daily' | 'weekly' | 'monthly' | 'yearly';
  startDate: Date;
  endDate: Date;
  providerBreakdown: Record<string, number>;
  equivalents: Co2Equivalents;
}

export interface Co2Equivalents {
  trees: number;
  kmDriving: number;
  phoneCharges: number;
}

export interface Co2Trend {
  date: Date;
  co2Grams: number;
  energyKwh: number;
  queryCount: number;
  tokenCount: number;
}

export interface Co2Comparison {
  model1: ModelCo2Stats;
  model2: ModelCo2Stats;
  savingsGrams: number;
  savingsPercent: number;
  recommendation: string;
}

export interface ModelCo2Stats {
  provider: string;
  model: string;
  totalCo2Grams: number;
  avgCo2PerQuery: number;
  energyPerMToken: number;
  renewablePercent: number;
}

export interface Co2LeaderboardEntry {
  rank: number;
  userId: string;
  userName: string;
  userImage?: string;
  totalCo2Grams: number;
  queryCount: number;
  avgCo2PerQuery: number;
  trend: 'up' | 'down' | 'stable';
  changePercent: number;
}

export interface Co2Badge {
  id: string;
  type: BadgeType;
  name: string;
  description: string;
  icon: string;
  earnedAt?: Date;
  progress?: number; // 0-100 percentage
  nextThreshold?: number;
}

export type BadgeType =
  | 'carbon_warrior'      // Saved X kg of CO2
  | 'green_streak'       // Used eco models for X days
  | 'team_champion'      // Lowest CO2 in organization
  | 'eco_optimizer'      // Switched to greener models X times
  | 'tree_planter'       // Saved equivalent of X trees
  | 'climate_hero'       // Achieved multiple sustainability goals
  | 'efficiency_expert'  // Best tokens-to-CO2 ratio
  | 'renewable_advocate'; // Used high-renewable models

export interface EcoModeSettings {
  enabled: boolean;
  preferenceLevel: 'strict' | 'balanced' | 'performance';
  maxCo2PerQuery: number; // grams
  alertOnThreshold: boolean;
  autoSuggestAlternatives: boolean;
  blockHighEmissions: boolean;
}

export interface Co2Report {
  id: string;
  period: {
    start: Date;
    end: Date;
  };
  userId?: string;
  organizationId?: string;
  departmentId?: string;

  // Core metrics
  totalQueries: number;
  totalTokens: number;
  totalCo2Grams: number;
  co2SavedGrams: number;
  avgCo2PerQuery: number;

  // Energy metrics
  totalEnergyKwh: number;
  renewableEnergyKwh: number;
  renewablePercent: number;

  // Equivalents
  equivalents: {
    treesPlanted: number;
    kmDriving: number;
    phoneCharges: number;
    homePowerDays: number;
  };

  // Provider breakdown
  providerBreakdown: Array<{
    provider: string;
    co2Grams: number;
    percentage: number;
    queryCount: number;
  }>;

  // Model breakdown
  modelBreakdown: Array<{
    provider: string;
    model: string;
    co2Grams: number;
    percentage: number;
    queryCount: number;
  }>;

  // Recommendations
  recommendations: string[];

  // Comparisons
  vsLastPeriod: {
    co2Change: number;
    percentChange: number;
    trend: 'better' | 'worse' | 'stable';
  };

  vsOrganizationAvg?: {
    difference: number;
    percentDifference: number;
    rank: number;
    totalUsers: number;
  };
}

export interface Co2AlertRule {
  id: string;
  type: 'threshold' | 'cumulative' | 'spike';
  threshold: number;
  period?: 'hour' | 'day' | 'week' | 'month';
  enabled: boolean;
  notificationChannels: ('email' | 'in-app' | 'slack')[];
}

export interface Co2Notification {
  id: string;
  type: Co2NotificationType;
  title: string;
  message: string;
  severity: 'info' | 'warning' | 'critical';
  data?: any;
  timestamp: Date;
  read: boolean;
}

export type Co2NotificationType =
  | 'threshold_exceeded'
  | 'badge_earned'
  | 'weekly_report'
  | 'eco_tip'
  | 'model_suggestion'
  | 'milestone_reached';

// Chart data types
export interface Co2ChartData {
  labels: string[];
  datasets: Array<{
    label: string;
    data: number[];
    backgroundColor?: string;
    borderColor?: string;
    fill?: boolean;
  }>;
}

// Eco mode model selection
export interface EcoModelSelection {
  originalModel: string;
  recommendedModel: string;
  reason: string;
  co2Savings: number;
  performanceImpact: 'minimal' | 'moderate' | 'significant';
  userChoice?: 'accept' | 'reject' | 'always' | 'never';
}