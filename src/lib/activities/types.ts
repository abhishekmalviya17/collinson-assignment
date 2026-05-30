/** The four activities we rank. Union type keeps them type-safe everywhere. */
export type ActivityId =
  | 'skiing'
  | 'surfing'
  | 'outdoor_sightseeing'
  | 'indoor_sightseeing';

/**
 * One day's weather, normalized — the ONLY input the ranker needs.
 * The API layer maps the raw Open-Meteo response into this shape, so the
 * ranking logic never touches network concerns.
 */
export interface DayWeather {
  date: string; // ISO date, e.g. "2026-05-31"
  tempMax: number; // °C
  tempMin: number; // °C
  precipitationSum: number; // mm
  snowfallSum: number; // cm
  windSpeedMax: number; // km/h
  weatherCode: number; // WMO code
}

/** Score for one activity, on one day or aggregated across days. */
export interface ActivityScore {
  activity: ActivityId;
  score: number; // 0–100
  reasons: string[]; // human-readable justifications
}

/** All activities ranked for a single day. */
export interface DayRanking {
  date: string;
  scores: ActivityScore[]; // sorted desc by score
}

/** The full result the UI consumes. */
export interface RankingResult {
  overall: ActivityScore[]; // aggregated across all days, sorted desc
  perDay: DayRanking[];
}

import { Building2, Snowflake, TreePine, Waves, type LucideIcon } from 'lucide-react';

/** Display metadata for each activity (label + icon for the UI). */
export const ACTIVITY_META: Record<
  ActivityId,
  { label: string; icon: LucideIcon }
> = {
  skiing: { label: 'Skiing', icon: Snowflake },
  surfing: { label: 'Surfing', icon: Waves },
  outdoor_sightseeing: { label: 'Outdoor sightseeing', icon: TreePine },
  indoor_sightseeing: { label: 'Indoor sightseeing', icon: Building2 },
};
