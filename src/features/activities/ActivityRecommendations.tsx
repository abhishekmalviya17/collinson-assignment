import type { ActivityScore, RankingResult } from '@/lib/activities/types';
import { formatRelativeDay } from '@/lib/format';
import { ActivityCard } from './ActivityCard';
import styles from './ActivityRecommendations.module.css';

interface ActivityRecommendationsProps {
  ranking: RankingResult;
  /** When set, show that day's ranking instead of the weekly overall. */
  selectedDay?: number | null;
}

/** Ranked activity recommendations derived from the forecast. */
export function ActivityRecommendations({
  ranking,
  selectedDay = null,
}: ActivityRecommendationsProps) {
  const dayEntry =
    selectedDay !== null ? ranking.perDay[selectedDay] : undefined;

  const scores: ActivityScore[] = dayEntry?.scores ?? ranking.overall;

  const context =
    dayEntry !== undefined
      ? `for ${formatRelativeDay(dayEntry.date, selectedDay ?? 0)}`
      : 'for the week ahead';

  return (
    <section className={styles.section} aria-label="Recommended activities">
      <h3 className={styles.heading}>Recommended activities</h3>
      <p className={styles.subheading}>
        Ranked by how well the forecast suits each activity{' '}
        <span className={styles.context}>{context}</span>.
      </p>
      <ol className={styles.list}>
        {scores.map((score, i) => (
          <ActivityCard key={score.activity} score={score} rank={i + 1} />
        ))}
      </ol>
    </section>
  );
}
