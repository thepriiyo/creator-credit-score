export type ConfidenceLevel = 'low' | 'medium' | 'high';

export interface ScoreResult {
  totalScore: number;
  dimensions: {
    engagementAuthenticity: number;
    audienceQuality: number;
    growthHealth: number;
    contentConsistency: number;
  };
  confidence: ConfidenceLevel;
  formulaVersion: string;
  createdAt: string;
}

export interface ScoreReport extends ScoreResult {
  id: string;
  handle: string;
  platform: 'youtube' | 'instagram';
  displayName: string;
  avatarUrl?: string;
  riskFlags: RiskFlag[];
}

export interface RiskFlag {
  id: string;
  severity: 'low' | 'medium' | 'high' | 'info';
  title: string;
  message: string;
}
