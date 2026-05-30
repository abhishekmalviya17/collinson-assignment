import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { request } from '@/api/graphql/client';
import {
  FORECAST_QUERY,
  type ForecastQueryResult,
  type ForecastQueryVars,
} from '@/api/graphql/queries';
import { rankActivities } from '@/lib/activities/ranking';
import type { City, Forecast } from '@/types';
import type { RankingResult } from '@/lib/activities/types';

/**
 * Fetches and caches the forecast for a selected city, and derives the
 * activity ranking from it. Pass `null` when no city is selected.
 */
export function useForecast(city: City | null) {
  const result = useQuery({
    queryKey: city
      ? ['forecast', city.latitude, city.longitude]
      : ['forecast', 'none'],
    queryFn: () =>
      request<ForecastQueryResult>(FORECAST_QUERY, {
        latitude: city!.latitude,
        longitude: city!.longitude,
        days: 7,
      } satisfies ForecastQueryVars).then((d) => d.forecast),
    enabled: city !== null,
  });

  const forecast: Forecast | undefined = result.data;

  // Derive ranking from the forecast; memoized so it only recomputes on change.
  const ranking: RankingResult | null = useMemo(
    () => (forecast ? rankActivities(forecast.days) : null),
    [forecast],
  );

  return {
    forecast,
    ranking,
    isLoading: city !== null && result.isLoading,
    isError: result.isError,
    error: result.error,
    refetch: result.refetch,
  };
}
