
export type SecurityLevel = 'VERY_DANGEROUS' | 'DANGEROUS' | 'WARNING' | 'SAFE';

export interface ThresholdConfig {
  min: number;
  max: number;
  label: string;
  badgeLabel: string;
  color: string;
  icon: string;
  riskLevel: 'HIGH' | 'MEDIUM' | 'LOW' | 'SAFE';
}

export const SECURITY_THRESHOLDS: Record<SecurityLevel, ThresholdConfig> = {
  VERY_DANGEROUS: {
    min: 0,
    max: 25,
    label: 'Sangat Berbahaya',
    badgeLabel: 'BERBAHAYA',
    color: '#c60000', // Deep Red
    icon: 'dangerous',
    riskLevel: 'HIGH'
  },
  DANGEROUS: {
    min: 26,
    max: 50,
    label: 'Berbahaya',
    badgeLabel: 'WASPADA',
    color: '#ef4444', // Red
    icon: 'warning',
    riskLevel: 'HIGH'
  },
  WARNING: {
    min: 51,
    max: 75,
    label: 'Cukup Aman',
    badgeLabel: 'WASPADA',
    color: '#f59e0b', // Amber/Orange
    icon: 'priority_high',
    riskLevel: 'MEDIUM'
  },
  SAFE: {
    min: 76,
    max: 100,
    label: 'Aman',
    badgeLabel: 'AMAN',
    color: '#10b981', // Emerald/Green
    icon: 'verified_user',
    riskLevel: 'SAFE'
  }
};

export const getSecurityConfig = (score: number): ThresholdConfig => {
  if (score <= 25) return SECURITY_THRESHOLDS.VERY_DANGEROUS;
  if (score <= 50) return SECURITY_THRESHOLDS.DANGEROUS;
  if (score <= 75) return SECURITY_THRESHOLDS.WARNING;
  return SECURITY_THRESHOLDS.SAFE;
};
