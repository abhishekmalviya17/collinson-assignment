import type { City, Forecast } from '@/types';

/** Query documents + their typed result/variable shapes. */

export const CITIES_QUERY = /* GraphQL */ `
  query Cities($name: String!, $count: Int) {
    cities(name: $name, count: $count) {
      id
      name
      country
      countryCode
      admin1
      latitude
      longitude
      timezone
      population
      displayName
    }
  }
`;

export interface CitiesQueryResult {
  cities: City[];
}
export interface CitiesQueryVars {
  name: string;
  count?: number;
}

export const FORECAST_QUERY = /* GraphQL */ `
  query Forecast($latitude: Float!, $longitude: Float!, $days: Int) {
    forecast(latitude: $latitude, longitude: $longitude, days: $days) {
      timezone
      current {
        temperature
        windSpeed
        weatherCode
        isDay
        time
      }
      days {
        date
        tempMax
        tempMin
        precipitationSum
        snowfallSum
        windSpeedMax
        weatherCode
      }
    }
  }
`;

export interface ForecastQueryResult {
  forecast: Forecast;
}
export interface ForecastQueryVars {
  latitude: number;
  longitude: number;
  days?: number;
}
