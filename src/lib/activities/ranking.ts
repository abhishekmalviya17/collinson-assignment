import type {
  ActivityId,
  ActivityScore,
  DayRanking,
  DayWeather,
  RankingResult,
} from './types';
import { isClearSky, isRainy, isSnowy } from './weatherCodes';

/** Keep every score within the 0–100 range. */
const clamp = (n: number): number => Math.max(0, Math.min(100, Math.round(n)));

/** Sort scores highest-first; stable tiebreak by activity id for determinism. */
const byScoreDesc = (a: ActivityScore, b: ActivityScore): number =>
  b.score - a.score || a.activity.localeCompare(b.activity);

type Scorer = (day: DayWeather) => { score: number; reasons: string[] };

const scoreSkiing: Scorer = (day) => {
  let score = 0;
  const reasons: string[] = [];

  // Snow is the dominant signal.
  if (day.snowfallSum > 0) {
    score += 50 + Math.min(day.snowfallSum * 5, 40); // up to +90
    reasons.push('Fresh snowfall');
  }
  if (isSnowy(day.weatherCode)) {
    score += 15;
    if (!reasons.length) reasons.push('Snowy conditions');
  }
  // Cold helps even without new snow (existing base, groomed runs).
  if (day.tempMax <= 0) {
    score += 25;
    reasons.push('Sub-zero temperatures');
  } else if (day.tempMax < 5) {
    score += 12;
    reasons.push('Cold enough for snow');
  }
  // Too warm kills it.
  if (day.tempMax > 12) {
    score -= 30;
    reasons.push('Too warm for snow');
  }

  return { score, reasons };
};

const scoreSurfing: Scorer = (day) => {
  let score = 0;
  const reasons: string[] = [];

  // Comfortable warmth.
  if (day.tempMax >= 18 && day.tempMax <= 32) {
    score += 45;
    reasons.push('Warm enough for the water');
  } else if (day.tempMax >= 14) {
    score += 20;
  } else {
    score -= 20;
    reasons.push('Too cold for surfing');
  }

  // Wind drives waves — but a gale is no good.
  if (day.windSpeedMax >= 12 && day.windSpeedMax <= 35) {
    score += 30;
    reasons.push('Good wind for waves');
  } else if (day.windSpeedMax > 45) {
    score -= 20;
    reasons.push('Too windy / stormy');
  } else if (day.windSpeedMax < 8) {
    score += 5;
    reasons.push('Calm — small waves');
  }

  // Snow or freezing rules it out.
  if (isSnowy(day.weatherCode) || day.snowfallSum > 0) {
    score -= 40;
  }
  if (day.weatherCode >= 95) {
    score -= 25;
    reasons.push('Thunderstorms');
  }

  return { score, reasons };
};

const scoreOutdoor: Scorer = (day) => {
  let score = 0;
  const reasons: string[] = [];

  // Mild, pleasant temperatures.
  if (day.tempMax >= 10 && day.tempMax <= 28) {
    score += 45;
    reasons.push('Mild temperatures');
  } else if (day.tempMax >= 5 && day.tempMax < 10) {
    score += 20;
  } else {
    score -= 15;
    reasons.push(day.tempMax < 5 ? 'Too cold to wander' : 'Too hot to wander');
  }

  // Dryness matters most for walking around.
  if (day.precipitationSum < 1) {
    score += 30;
    reasons.push('Dry day');
  } else if (day.precipitationSum < 5) {
    score += 10;
  } else {
    score -= 25;
    reasons.push('Wet day');
  }

  if (isClearSky(day.weatherCode)) {
    score += 15;
    reasons.push('Clear skies');
  }
  if (isRainy(day.weatherCode)) {
    score -= 15;
  }
  if (day.windSpeedMax > 40) {
    score -= 15;
    reasons.push('Strong winds');
  }

  return { score, reasons };
};

const scoreIndoor: Scorer = (day) => {
  // Indoor is the fallback: it climbs as outdoor conditions worsen.
  let score = 30; // baseline — always a reasonable option
  const reasons: string[] = [];

  if (day.precipitationSum >= 5) {
    score += 35;
    reasons.push('Rainy — better indoors');
  } else if (day.precipitationSum >= 1) {
    score += 15;
  }
  if (isRainy(day.weatherCode)) {
    score += 10;
  }
  if (day.snowfallSum > 0 || isSnowy(day.weatherCode)) {
    score += 15;
    reasons.push('Snowy — cozy indoors');
  }
  if (day.tempMax < 2 || day.tempMax > 33) {
    score += 20;
    reasons.push('Extreme temperatures');
  }
  if (day.windSpeedMax > 40) {
    score += 10;
    reasons.push('Too windy outside');
  }
  if (day.weatherCode >= 95) {
    score += 15;
    reasons.push('Thunderstorms');
  }

  if (!reasons.length) reasons.push('A solid all-weather choice');

  return { score, reasons };
};

const SCORERS: Record<ActivityId, Scorer> = {
  skiing: scoreSkiing,
  surfing: scoreSurfing,
  outdoor_sightseeing: scoreOutdoor,
  indoor_sightseeing: scoreIndoor,
};

/** Score all four activities for a single day, sorted best-first. */
export function scoreDay(day: DayWeather): ActivityScore[] {
  return (Object.keys(SCORERS) as ActivityId[])
    .map((activity) => {
      const { score, reasons } = SCORERS[activity](day);
      return { activity, score: clamp(score), reasons };
    })
    .sort(byScoreDesc);
}

/**
 * Rank activities across a multi-day forecast.
 * Returns a per-day breakdown plus an overall ranking (mean score per activity).
 */
export function rankActivities(days: DayWeather[]): RankingResult {
  const perDay: DayRanking[] = days.map((day) => ({
    date: day.date,
    scores: scoreDay(day),
  }));

  const activities = Object.keys(SCORERS) as ActivityId[];
  const overall: ActivityScore[] = activities
    .map((activity) => {
      if (perDay.length === 0) {
        return { activity, score: 0, reasons: [] };
      }
      const dayScores = perDay.map(
        (d) => d.scores.find((s) => s.activity === activity)!,
      );
      const mean =
        dayScores.reduce((sum, s) => sum + s.score, 0) / dayScores.length;
      // Surface the most common reasons across the week (top 3 by frequency).
      const reasonCounts = new Map<string, number>();
      for (const s of dayScores) {
        for (const r of s.reasons) {
          reasonCounts.set(r, (reasonCounts.get(r) ?? 0) + 1);
        }
      }
      const reasons = [...reasonCounts.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([reason]) => reason);

      return { activity, score: clamp(mean), reasons };
    })
    .sort(byScoreDesc);

  return { overall, perDay };
}
