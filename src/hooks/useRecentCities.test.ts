import { renderHook, act } from '@testing-library/react';
import { useRecentCities } from './useRecentCities';
import type { City } from '@/types';

const makeCity = (id: number, name: string): City => ({
  id,
  name,
  country: 'Country',
  countryCode: 'CC',
  latitude: 0,
  longitude: 0,
  timezone: 'UTC',
  displayName: name,
});

describe('useRecentCities', () => {
  beforeEach(() => localStorage.clear());

  it('adds a city to the front of the list', () => {
    const { result } = renderHook(() => useRecentCities());
    act(() => result.current.addRecent(makeCity(1, 'London')));
    expect(result.current.recent.map((c) => c.name)).toEqual(['London']);
  });

  it('de-duplicates and moves repeats to the front', () => {
    const { result } = renderHook(() => useRecentCities());
    act(() => result.current.addRecent(makeCity(1, 'London')));
    act(() => result.current.addRecent(makeCity(2, 'Paris')));
    act(() => result.current.addRecent(makeCity(1, 'London')));
    expect(result.current.recent.map((c) => c.name)).toEqual([
      'London',
      'Paris',
    ]);
  });

  it('caps the list at five entries', () => {
    const { result } = renderHook(() => useRecentCities());
    act(() => {
      for (let i = 1; i <= 7; i++) result.current.addRecent(makeCity(i, `C${i}`));
    });
    expect(result.current.recent).toHaveLength(5);
    expect(result.current.recent[0]!.name).toBe('C7'); // newest first
  });

  it('clears the list', () => {
    const { result } = renderHook(() => useRecentCities());
    act(() => result.current.addRecent(makeCity(1, 'London')));
    act(() => result.current.clearRecent());
    expect(result.current.recent).toEqual([]);
  });
});
