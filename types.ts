export interface ProjectInput {
  name: string;
  description: string;
  industry: string;
  projectType: string;
  budget: string;
  timeline: string;
  location: string;
  teamSize: string;
  experienceLevel: string;
  complexity: string;
  targetAudience: string;
  hasApiIntegration: boolean;
}

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
}

export interface MarketResearchResult {
  summary: string;
  sources: GroundingChunk[];
}

export interface FeasibilityReport {
  projectTitle: string;
  executiveSummary: string;
  marketFeasibility: string;
  technicalFeasibility: string;
  financialProjections: string;
  riskAssessment: string;
  recommendedTimeline: string;
  overallScore: number; // 0-100
  successProbability: string;
}

export enum AnalysisStage {
  IDLE = 'IDLE',
  QUICK_SCAN = 'QUICK_SCAN',
  MARKET_RESEARCH = 'MARKET_RESEARCH',
  DEEP_THINKING = 'DEEP_THINKING',
  COMPLETE = 'COMPLETE',
  ERROR = 'ERROR'
}

export interface CountryData {
  code: string;
  name: string;
  currency: string;
  symbol: string;
  costMultiplier: number;
}

export const COUNTRIES: CountryData[] = [
  { code: 'US', name: 'United States', currency: 'USD', symbol: '$', costMultiplier: 1.0 },
  { code: 'GB', name: 'United Kingdom', currency: 'GBP', symbol: '£', costMultiplier: 1.2 },
  { code: 'DE', name: 'Germany', currency: 'EUR', symbol: '€', costMultiplier: 1.1 },
  { code: 'FR', name: 'France', currency: 'EUR', symbol: '€', costMultiplier: 1.05 },
  { code: 'JP', name: 'Japan', currency: 'JPY', symbol: '¥', costMultiplier: 1.3 },
  { code: 'IN', name: 'India', currency: 'INR', symbol: '₹', costMultiplier: 0.25 },
  { code: 'CN', name: 'China', currency: 'CNY', symbol: '¥', costMultiplier: 0.6 },
  { code: 'AU', name: 'Australia', currency: 'AUD', symbol: 'A$', costMultiplier: 1.15 },
  { code: 'CA', name: 'Canada', currency: 'CAD', symbol: 'C$', costMultiplier: 0.95 },
  { code: 'BR', name: 'Brazil', currency: 'BRL', symbol: 'R$', costMultiplier: 0.35 },
  { code: 'MX', name: 'Mexico', currency: 'MXN', symbol: '$', costMultiplier: 0.4 },
  { code: 'KR', name: 'South Korea', currency: 'KRW', symbol: '₩', costMultiplier: 0.85 },
  { code: 'SG', name: 'Singapore', currency: 'SGD', symbol: 'S$', costMultiplier: 1.25 },
  { code: 'ZA', name: 'South Africa', currency: 'ZAR', symbol: 'R', costMultiplier: 0.5 },
  { code: 'RU', name: 'Russia', currency: 'RUB', symbol: '₽', costMultiplier: 0.3 },
  { code: 'AE', name: 'UAE', currency: 'AED', symbol: 'د.إ', costMultiplier: 1.4 },
  { code: 'SE', name: 'Sweden', currency: 'SEK', symbol: 'kr', costMultiplier: 1.1 },
  { code: 'NO', name: 'Norway', currency: 'NOK', symbol: 'kr', costMultiplier: 1.3 },
  { code: 'DK', name: 'Denmark', currency: 'DKK', symbol: 'kr', costMultiplier: 1.15 },
  { code: 'FI', name: 'Finland', currency: 'EUR', symbol: '€', costMultiplier: 1.05 },
];

export const PROJECT_TYPES = [
  'Web Application',
  'Mobile App',
  'Desktop Software',
  'E-commerce Platform',
  'SaaS Product',
  'API/Backend Service',
  'Data Analytics Platform',
  'AI/ML Solution',
  'IoT System',
  'Blockchain Application',
  'Game Development',
  'Educational Platform',
  'Healthcare Solution',
  'Financial Technology',
  'Social Media Platform',
  'Content Management System',
  'Enterprise Software',
  'Marketplace Platform',
  'Other'
];

export const EXPERIENCE_LEVELS = [
  { value: 'junior', label: 'Junior (0-2 years)', multiplier: 1.4 },
  { value: 'mid', label: 'Mid-level (2-5 years)', multiplier: 1.0 },
  { value: 'senior', label: 'Senior (5+ years)', multiplier: 0.8 },
  { value: 'expert', label: 'Expert (10+ years)', multiplier: 0.6 }
];

export const COMPLEXITY_LEVELS = [
  { value: 'simple', label: 'Simple', multiplier: 0.8 },
  { value: 'moderate', label: 'Moderate', multiplier: 1.0 },
  { value: 'complex', label: 'Complex', multiplier: 1.3 },
  { value: 'enterprise', label: 'Enterprise', multiplier: 1.6 }
];
