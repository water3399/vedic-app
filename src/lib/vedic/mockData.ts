import type { BirthData, PlanetPosition, VedicChartData, VedicHouse } from './types';

export const DEFAULT_BIRTH_DATA: BirthData = {
  name: 'WATER',
  date: '1981-03-23',
  time: '13:12',
  city: 'Taipei',
  countryCode: 'TW',
  latitude: 25.033,
  longitude: 121.5654,
  timezone: 8,
  timeZoneId: 'Asia/Taipei',
  gender: 'male',
};

export const SIGN_NAMES = [
  'Aries',
  'Taurus',
  'Gemini',
  'Cancer',
  'Leo',
  'Virgo',
  'Libra',
  'Scorpio',
  'Sagittarius',
  'Capricorn',
  'Aquarius',
  'Pisces',
];

export const SIGN_GLYPHS = [
  'Mesha',
  'Vrishabha',
  'Mithuna',
  'Karka',
  'Simha',
  'Kanya',
  'Tula',
  'Vrischika',
  'Dhanu',
  'Makara',
  'Kumbha',
  'Meena',
];

const mockPlanets: PlanetPosition[] = [
  { id: 'sun', name: 'Sun', sanskrit: 'Surya', symbol: '☉', sign: 'Pisces', signIndex: 11, degree: 9.42, house: 10, nakshatra: 'Uttara Bhadrapada', pada: 2 },
  { id: 'moon', name: 'Moon', sanskrit: 'Chandra', symbol: '☾', sign: 'Libra', signIndex: 6, degree: 21.16, house: 5, nakshatra: 'Vishakha', pada: 1 },
  { id: 'mars', name: 'Mars', sanskrit: 'Mangala', symbol: '♂', sign: 'Pisces', signIndex: 11, degree: 28.51, house: 10, nakshatra: 'Revati', pada: 4 },
  { id: 'mercury', name: 'Mercury', sanskrit: 'Budha', symbol: '☿', sign: 'Aquarius', signIndex: 10, degree: 24.74, house: 9, nakshatra: 'Purva Bhadrapada', pada: 2 },
  { id: 'jupiter', name: 'Jupiter', sanskrit: 'Guru', symbol: '♃', sign: 'Virgo', signIndex: 5, degree: 13.03, house: 4, nakshatra: 'Hasta', pada: 2, retrograde: true },
  { id: 'venus', name: 'Venus', sanskrit: 'Shukra', symbol: '♀', sign: 'Aries', signIndex: 0, degree: 1.87, house: 11, nakshatra: 'Ashwini', pada: 1 },
  { id: 'saturn', name: 'Saturn', sanskrit: 'Shani', symbol: '♄', sign: 'Virgo', signIndex: 5, degree: 14.89, house: 4, nakshatra: 'Hasta', pada: 2, retrograde: true },
  { id: 'rahu', name: 'Rahu', sanskrit: 'Rahu', symbol: '☊', sign: 'Cancer', signIndex: 3, degree: 16.22, house: 2, nakshatra: 'Pushya', pada: 4, retrograde: true },
  { id: 'ketu', name: 'Ketu', sanskrit: 'Ketu', symbol: '☋', sign: 'Capricorn', signIndex: 9, degree: 16.22, house: 8, nakshatra: 'Shravana', pada: 2, retrograde: true },
];

export function buildMockChart(birthData: BirthData = DEFAULT_BIRTH_DATA): VedicChartData {
  const houses: VedicHouse[] = SIGN_NAMES.map((sign, signIndex) => ({
    house: ((signIndex + 1) % 12) + 1,
    sign,
    signIndex,
    planets: mockPlanets.filter((planet) => planet.signIndex === signIndex),
  }));

  return {
    id: crypto.randomUUID(),
    birthData,
    ayanamsa: 'Lahiri',
    lagnaSign: 'Gemini',
    moonSign: 'Libra',
    sunSign: 'Pisces',
    atmaKaraka: 'Mars',
    houses,
    planets: mockPlanets,
    currentDasha: [
      { planet: 'Rahu', start: '2015-10-20', end: '2033-10-20', level: 'maha' },
      { planet: 'Mercury', start: '2024-07-12', end: '2027-01-30', level: 'antar' },
      { planet: 'Venus', start: '2026-02-11', end: '2026-07-12', level: 'pratyantar' },
    ],
    yogas: [
      { name: 'Dharma-Karma link', strength: 'moderate', summary: '9th and 10th house themes both activate study, counsel, travel, and vocation.' },
      { name: 'Guru-Shani discipline', strength: 'strong', summary: 'Jupiter and Saturn together emphasize long-form learning and structured responsibility.' },
      { name: 'Rahu in wealth axis', strength: 'subtle', summary: 'The 2/8 axis asks for conscious speech, shared resources, and careful risk boundaries.' },
    ],
    generatedAt: new Date().toISOString(),
    source: 'mock',
  };
}
