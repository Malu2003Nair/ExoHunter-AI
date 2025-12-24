export enum PlanetStatus {
  CONFIRMED = 'Confirmed Planet',
  CANDIDATE = 'Candidate',
  FALSE_POSITIVE = 'False Positive',
  UNKNOWN = 'Unknown'
}

export interface PlanetParameters {
  lightCurveId?: string; // e.g., KIC-12345678
  orbitalPeriod: number; // days
  transitDuration: number; // hours
  transitDepth: number; // ppm
  planetRadius: number; // Earth radii
  equilibriumTemp: number; // Kelvin
  stellarRadius: number; // Solar radii
  stellarMass: number; // Solar mass
  orbitSemiMajorAxis: number; // AU
}

export interface HabitabilityBreakdown {
  fluxScore: number; // 0-100
  radiusScore: number; // 0-100
  tempScore: number; // 0-100
  explanation: string;
}

export interface FeatureImportance {
  orbitalPeriod: number;
  transitDepth: number;
  planetRadius: number;
  equilibriumTemp: number;
  transitDuration: number;
}

export type AgreementType = 'Agree' | 'Disagree' | 'Neutral';

export interface ExpertAnnotation {
  id: string;
  text: string;
  agreement: AgreementType;
  timestamp: number;
}

export interface LightCurvePoint {
  phase: number; // hours relative to transit center
  flux: number; // normalized flux
  saliency: number; // 0-1 attribution score
}

export interface PredictionResult {
  status: PlanetStatus;
  confidence: number;
  uncertaintyLevel: 'Low' | 'Medium' | 'High';
  featureImportance: FeatureImportance;
  reasoning: string[];
  similarKeplerObject?: string;
  habitabilityScore?: number; // 0-100
  habitabilityBreakdown?: HabitabilityBreakdown;
  physicalConsistencyMessage?: string;
  annotations?: ExpertAnnotation[];
  lightCurveData?: LightCurvePoint[];
}

export interface DatasetItem extends PlanetParameters {
  id: string;
  name: string;
  status: PlanetStatus;
  discoveryYear: number;
}