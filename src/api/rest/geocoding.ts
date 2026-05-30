import type { City } from '@/types';
import { fetchJson } from './client';

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';

/** Raw shape of a single result from the Geocoding API. */
interface RawGeoResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  country_code: string;
  admin1?: string;
  timezone: string;
  population?: number;
}

interface RawGeoResponse {
  results?: RawGeoResult[];
}

/** Build the "City, Region, Country" label, skipping missing parts. */
function toDisplayName(r: RawGeoResult): string {
  return [r.name, r.admin1, r.country].filter(Boolean).join(', ');
}

function normalize(r: RawGeoResult): City {
  return {
    id: r.id,
    name: r.name,
    country: r.country,
    countryCode: r.country_code,
    admin1: r.admin1,
    latitude: r.latitude,
    longitude: r.longitude,
    timezone: r.timezone,
    population: r.population,
    displayName: toDisplayName(r),
  };
}

/**
 * Search cities by partial or complete name.
 * Returns an empty array for blank/too-short queries (the API needs >= 2 chars).
 */
export async function searchCities(
  name: string,
  count = 8,
): Promise<City[]> {
  const query = name.trim();
  if (query.length < 2) return [];

  const data = await fetchJson<RawGeoResponse>(GEOCODING_URL, {
    name: query,
    count,
    language: 'en',
    format: 'json',
  });

  return (data.results ?? []).map(normalize);
}
