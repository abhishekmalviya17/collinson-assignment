import { useCallback } from 'react';
import type { City } from '@/types';
import { useLocalStorage } from './useLocalStorage';

const STORAGE_KEY = 'travel-planner:recent-cities';
const MAX_RECENT = 5;

/** Persisted most-recently-selected cities (newest first, de-duplicated). */
export function useRecentCities() {
  const [recent, setRecent] = useLocalStorage<City[]>(STORAGE_KEY, []);

  const addRecent = useCallback(
    (city: City) => {
      setRecent((prev) => {
        const withoutDupe = prev.filter((c) => c.id !== city.id);
        return [city, ...withoutDupe].slice(0, MAX_RECENT);
      });
    },
    [setRecent],
  );

  const clearRecent = useCallback(() => setRecent([]), [setRecent]);

  return { recent, addRecent, clearRecent };
}
