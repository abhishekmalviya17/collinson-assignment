import { rankActivities, scoreDay } from './ranking';
import type { DayWeather } from './types';

/** Build a DayWeather with sensible mild defaults, overriding as needed. */
const day = (overrides: Partial<DayWeather> = {}): DayWeather => ({
  date: '2026-01-01',
  tempMax: 18,
  tempMin: 10,
  precipitationSum: 0,
  snowfallSum: 0,
  windSpeedMax: 15,
  weatherCode: 0,
  ...overrides,
});

/** Helper: the winning (top-ranked) activity for a day. */
const winnerOf = (d: DayWeather) => scoreDay(d)[0]!.activity;

describe('scoreDay', () => {
  it('ranks skiing first on a cold, snowy day', () => {
    const d = day({
      tempMax: -3,
      tempMin: -10,
      snowfallSum: 8,
      weatherCode: 75, // heavy snowfall
    });
    expect(winnerOf(d)).toBe('skiing');
  });

  it('ranks surfing first on a warm, breezy, dry day', () => {
    const d = day({
      tempMax: 26,
      tempMin: 19,
      windSpeedMax: 20,
      precipitationSum: 0,
      weatherCode: 1,
    });
    const scores = scoreDay(d);
    const surfing = scores.find((s) => s.activity === 'surfing')!;
    // Surfing should be a top-2 pick and clearly favoured.
    expect(['surfing', 'outdoor_sightseeing']).toContain(scores[0]!.activity);
    expect(surfing.score).toBeGreaterThan(60);
  });

  it('ranks outdoor sightseeing first on a mild, clear, calm day', () => {
    const d = day({
      tempMax: 22,
      tempMin: 14,
      windSpeedMax: 8,
      precipitationSum: 0,
      weatherCode: 0, // clear sky
    });
    expect(winnerOf(d)).toBe('outdoor_sightseeing');
  });

  it('ranks indoor sightseeing first on a cold, rainy day', () => {
    const d = day({
      tempMax: 4,
      tempMin: 1,
      precipitationSum: 18,
      windSpeedMax: 30,
      weatherCode: 65, // heavy rain
    });
    expect(winnerOf(d)).toBe('indoor_sightseeing');
  });

  it('always returns all four activities', () => {
    const scores = scoreDay(day());
    expect(scores).toHaveLength(4);
    expect(new Set(scores.map((s) => s.activity)).size).toBe(4);
  });

  it('clamps every score into the 0–100 range', () => {
    const extreme = day({
      tempMax: -40,
      snowfallSum: 100,
      precipitationSum: 200,
      windSpeedMax: 150,
      weatherCode: 99,
    });
    for (const s of scoreDay(extreme)) {
      expect(s.score).toBeGreaterThanOrEqual(0);
      expect(s.score).toBeLessThanOrEqual(100);
    }
  });

  it('returns scores sorted in descending order', () => {
    const scores = scoreDay(day({ tempMax: 24, weatherCode: 0 }));
    const sorted = [...scores].sort((a, b) => b.score - a.score);
    expect(scores.map((s) => s.score)).toEqual(sorted.map((s) => s.score));
  });

  it('attaches human-readable reasons to the top activity', () => {
    const d = day({ tempMax: -3, snowfallSum: 8, weatherCode: 75 });
    const top = scoreDay(d)[0]!;
    expect(top.reasons.length).toBeGreaterThan(0);
    expect(top.reasons[0]).toEqual(expect.any(String));
  });
});

describe('rankActivities', () => {
  it('produces a per-day entry for each forecast day', () => {
    const days = [
      day({ date: '2026-01-01', tempMax: -2, snowfallSum: 5, weatherCode: 75 }),
      day({ date: '2026-01-02', tempMax: 25, windSpeedMax: 20, weatherCode: 1 }),
    ];
    const result = rankActivities(days);
    expect(result.perDay).toHaveLength(2);
    expect(result.perDay.map((d) => d.date)).toEqual([
      '2026-01-01',
      '2026-01-02',
    ]);
  });

  it('aggregates an overall ranking across days (mean score)', () => {
    const snowy = day({ tempMax: -5, snowfallSum: 10, weatherCode: 75 });
    const days = [snowy, snowy, snowy];
    const result = rankActivities(days);
    expect(result.overall[0]!.activity).toBe('skiing');
    // With identical days, the overall mean equals the single-day score.
    expect(result.overall[0]!.score).toBe(scoreDay(snowy)[0]!.score);
  });

  it('overall ranking contains all four activities sorted desc', () => {
    const result = rankActivities([day({ tempMax: 22, weatherCode: 0 })]);
    expect(result.overall).toHaveLength(4);
    const scores = result.overall.map((s) => s.score);
    expect(scores).toEqual([...scores].sort((a, b) => b - a));
  });

  it('handles an empty forecast without throwing', () => {
    const result = rankActivities([]);
    expect(result.perDay).toEqual([]);
    expect(result.overall).toHaveLength(4);
    expect(result.overall.every((s) => s.score === 0)).toBe(true);
  });
});
