import type { BirthData } from './types';

export interface PlaceSuggestion {
  city: string;
  countryCode: string;
  latitude: number;
  longitude: number;
  timezone: number;
  timeZoneId: string;
  label: string;
}

const FALLBACK_PLACES: PlaceSuggestion[] = [
  { city: 'Taipei', countryCode: 'TW', latitude: 25.033, longitude: 121.5654, timezone: 8, timeZoneId: 'Asia/Taipei', label: 'Taipei, Taiwan' },
  { city: 'Hong Kong', countryCode: 'HK', latitude: 22.3193, longitude: 114.1694, timezone: 8, timeZoneId: 'Asia/Hong_Kong', label: 'Hong Kong' },
  { city: 'Singapore', countryCode: 'SG', latitude: 1.3521, longitude: 103.8198, timezone: 8, timeZoneId: 'Asia/Singapore', label: 'Singapore' },
  { city: 'Shanghai', countryCode: 'CN', latitude: 31.2304, longitude: 121.4737, timezone: 8, timeZoneId: 'Asia/Shanghai', label: 'Shanghai, China' },
  { city: 'Beijing', countryCode: 'CN', latitude: 39.9042, longitude: 116.4074, timezone: 8, timeZoneId: 'Asia/Shanghai', label: 'Beijing, China' },
  { city: 'New York', countryCode: 'US', latitude: 40.7128, longitude: -74.006, timezone: -5, timeZoneId: 'America/New_York', label: 'New York, United States' },
  { city: 'Los Angeles', countryCode: 'US', latitude: 34.0522, longitude: -118.2437, timezone: -8, timeZoneId: 'America/Los_Angeles', label: 'Los Angeles, United States' },
  { city: 'London', countryCode: 'GB', latitude: 51.5072, longitude: -0.1276, timezone: 0, timeZoneId: 'Europe/London', label: 'London, United Kingdom' },
  { city: 'Tokyo', countryCode: 'JP', latitude: 35.6762, longitude: 139.6503, timezone: 9, timeZoneId: 'Asia/Tokyo', label: 'Tokyo, Japan' },
];

interface OpenMeteoResult {
  name: string;
  country_code: string;
  latitude: number;
  longitude: number;
  timezone: string;
  country?: string;
  admin1?: string;
}

function getOffsetHours(timeZoneId: string, date: string, time: string): number {
  try {
    const instant = new Date(`${date || '2000-01-01'}T${time || '12:00'}:00Z`);
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: timeZoneId,
      timeZoneName: 'shortOffset',
    }).formatToParts(instant);
    const value = parts.find((part) => part.type === 'timeZoneName')?.value || 'GMT';
    const match = value.match(/GMT([+-])(\d{1,2})(?::?(\d{2}))?/);
    if (!match) return 0;
    const sign = match[1] === '-' ? -1 : 1;
    const hours = Number(match[2]);
    const minutes = Number(match[3] || 0);
    return sign * (hours + minutes / 60);
  } catch {
    return 0;
  }
}

function matchFallback(city: string, countryCode: string): PlaceSuggestion | null {
  const normalizedCity = city.trim().toLowerCase();
  const normalizedCountry = countryCode.trim().toLowerCase();
  return FALLBACK_PLACES.find((place) => {
    const sameCity = place.city.toLowerCase() === normalizedCity || place.label.toLowerCase().includes(normalizedCity);
    const sameCountry = !normalizedCountry || place.countryCode.toLowerCase() === normalizedCountry;
    return sameCity && sameCountry;
  }) || null;
}

export async function lookupBirthPlace(birthData: BirthData, signal?: AbortSignal): Promise<PlaceSuggestion | null> {
  const fallback = matchFallback(birthData.city, birthData.countryCode);
  if (fallback) return fallback;

  if (!birthData.city.trim()) return null;

  const params = new URLSearchParams({
    name: birthData.city.trim(),
    count: '5',
    language: 'en',
    format: 'json',
  });

  const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?${params.toString()}`, { signal });
  if (!response.ok) return null;
  const data = (await response.json()) as { results?: OpenMeteoResult[] };
  const country = birthData.countryCode.trim().toUpperCase();
  const result = (data.results || []).find((item) => !country || item.country_code === country) || data.results?.[0];
  if (!result?.timezone) return null;

  const timezone = getOffsetHours(result.timezone, birthData.date, birthData.time);
  return {
    city: result.name,
    countryCode: result.country_code,
    latitude: result.latitude,
    longitude: result.longitude,
    timezone,
    timeZoneId: result.timezone,
    label: [result.name, result.admin1, result.country].filter(Boolean).join(', '),
  };
}
