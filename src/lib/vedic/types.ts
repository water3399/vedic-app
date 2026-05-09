export type Gender = 'female' | 'male' | 'other';

export interface BirthData {
  name: string;
  date: string;
  time: string;
  city: string;
  countryCode: string;
  latitude: number;
  longitude: number;
  timezone: number;
  timeZoneId?: string;
  gender: Gender;
}

export type PlanetId =
  | 'sun'
  | 'moon'
  | 'mars'
  | 'mercury'
  | 'jupiter'
  | 'venus'
  | 'saturn'
  | 'rahu'
  | 'ketu';

export interface PlanetPosition {
  id: PlanetId;
  name: string;
  sanskrit: string;
  symbol: string;
  sign: string;
  signIndex: number;
  degree: number;
  house: number;
  nakshatra: string;
  pada: number;
  retrograde?: boolean;
  dignity?: 'exalted' | 'debilitated' | 'own' | 'moolatrikona' | 'neutral';
}

export interface VedicHouse {
  house: number;
  sign: string;
  signIndex: number;
  planets: PlanetPosition[];
}

export interface DashaPeriod {
  planet: string;
  start: string;
  end: string;
  level: 'maha' | 'antar' | 'pratyantar';
}

export interface YogaResult {
  name: string;
  strength: 'strong' | 'moderate' | 'subtle';
  summary: string;
}

export interface VedicChartData {
  id: string;
  birthData: BirthData;
  ayanamsa: string;
  lagnaSign: string;
  moonSign: string;
  sunSign: string;
  atmaKaraka: string;
  houses: VedicHouse[];
  planets: PlanetPosition[];
  currentDasha: DashaPeriod[];
  yogas: YogaResult[];
  generatedAt: string;
  source: 'mock' | 'pyjhora';
}

export interface VedicAiSections {
  houses_interpretation?: string;
  mks_interpretation?: string;
  retrograde_interpretation?: string;
  ishta_devata?: {
    deity?: string;
    mantra?: string;
    interpretation?: string;
  };
  yearly_predictions?: Array<{
    year: number;
    theme: string;
    details: string;
  }>;
  remedies?: {
    mantras?: string[];
    gemstones?: string[];
    charity?: string[];
    fasting?: string[];
  };
  sade_sati?: {
    active?: boolean;
    phase?: string;
    interpretation?: string;
  };
  transit?: {
    jupiter?: { sign?: string; house?: number; interpretation?: string };
    saturn?: { sign?: string; house?: number; interpretation?: string };
    rahu_ketu?: { rahu_sign?: string; ketu_sign?: string; interpretation?: string };
  };
}

export interface StoredVedicReport {
  id: string;
  createdAt: string;
  chart: VedicChartData;
  analysis: string;
  aiSections?: VedicAiSections;
  reportSummary?: string;
}

export interface ReportTable {
  headers: string[];
  rows: string[][];
}

export interface ReportMetric {
  label: string;
  value: string | number;
  ratio?: number;
  status?: string;
}

export interface ReportCard {
  title: string;
  subtitle?: string;
  status?: 'good' | 'warn' | 'neutral' | 'accent';
  body: string;
  items?: string[];
}

export interface VedicReportSection {
  id: string;
  index: number;
  title: string;
  englishTitle: string;
  icon: string;
  summary: string;
  table?: ReportTable;
  metrics?: ReportMetric[];
  cards?: ReportCard[];
}

export interface VedicFullReport {
  nativeName: string;
  birthLine: string;
  sections: VedicReportSection[];
}
