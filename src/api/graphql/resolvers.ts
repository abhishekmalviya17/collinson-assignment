import { searchCities } from '@/api/rest/geocoding';
import { getForecast } from '@/api/rest/forecast';
import type { City, Forecast } from '@/types';

/**
 * Root resolvers map GraphQL fields onto the typed REST clients.
 * This is the only seam between the GraphQL interface and the REST layer.
 */
export const rootValue = {
  cities: ({
    name,
    count,
  }: {
    name: string;
    count?: number;
  }): Promise<City[]> => searchCities(name, count),

  forecast: ({
    latitude,
    longitude,
    days,
  }: {
    latitude: number;
    longitude: number;
    days?: number;
  }): Promise<Forecast> => getForecast(latitude, longitude, days),
};
