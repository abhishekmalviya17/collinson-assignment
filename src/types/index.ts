import type { DayWeather } from '@/lib/activities/types';

/**
 * A city suggestion, normalized from the Open-Meteo Geocoding API.
 * `displayName` is precomputed for the UI (e.g. "London, England, United Kingdom").
 */
export interface City {
  id: number;
  name: string;
  country: string;
  countryCode: string;
  admin1?: string; // region / state, e.g. "England"
  latitude: number;
  longitude: number;
  timezone: string;
  population?: number;
  displayName: string;
}

/** Current conditions, normalized from the forecast response. */
export interface CurrentWeather {
  temperature: number; // °C
  windSpeed: number; // km/h
  weatherCode: number; // WMO code
  isDay: boolean;
  time: string; // ISO timestamp
}

/** The full forecast our app consumes: current conditions + normalized daily days. */
export interface Forecast {
  timezone: string;
  current: CurrentWeather;
  days: DayWeather[];
}

export type { DayWeather };
