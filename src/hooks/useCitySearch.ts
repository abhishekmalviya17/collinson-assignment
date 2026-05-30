import { useQuery } from '@tanstack/react-query';
import { request } from '@/api/graphql/client';
import {
  CITIES_QUERY,
  type CitiesQueryResult,
  type CitiesQueryVars,
} from '@/api/graphql/queries';
import type { City } from '@/types';
import { useDebounce } from './useDebounce';

const MIN_QUERY_LENGTH = 2;

/**
 * Debounced, cached city search.
 *
 * - Debounces the raw input so we only hit the API after typing settles.
 * - TanStack Query caches per query string and dedupes in-flight requests.
 * - Disabled for queries shorter than the minimum length.
 */
export function useCitySearch(rawQuery: string, debounceMs = 300) {
  const query = useDebounce(rawQuery.trim(), debounceMs);
  const enabled = query.length >= MIN_QUERY_LENGTH;

  const result = useQuery({
    queryKey: ['cities', query],
    queryFn: () =>
      request<CitiesQueryResult>(CITIES_QUERY, {
        name: query,
        count: 8,
      } satisfies CitiesQueryVars).then((d) => d.cities),
    enabled,
    staleTime: 5 * 60 * 1000, // city results are stable
  });

  const cities: City[] = result.data ?? [];

  return {
    cities,
    isLoading: enabled && result.isLoading,
    isError: result.isError,
    error: result.error,
    // True when the user has typed enough but the API returned nothing.
    isEmpty: enabled && !result.isLoading && !result.isError && cities.length === 0,
    // The debounced query actually in effect (useful for UI messaging).
    activeQuery: query,
  };
}
