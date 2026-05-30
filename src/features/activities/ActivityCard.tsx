import { ACTIVITY_META, type ActivityScore } from '@/lib/activities/types';
import styles from './ActivityRecommendations.module.css';

interface ActivityCardProps {
  score: ActivityScore;
  rank: number; // 1-based position in the ranking
}

/** Map a 0–100 score to a qualitative band for color + label. */
function band(score: number): { className: string; label: string } {
  if (score >= 70) return { className: styles.bandHigh ?? '', label: 'Great' };
  if (score >= 40) return { className: styles.bandMid ?? '', label: 'Fair' };
  return { className: styles.bandLow ?? '', label: 'Poor' };
}

/** A single ranked activity with its score bar and supporting reasons. */
export function ActivityCard({ score, rank }: ActivityCardProps) {
  const meta = ACTIVITY_META[score.activity];
  const isTop = rank === 1;
  const { className: bandClass, label: bandLabel } = band(score.score);

  return (
    <li
      className={`${styles.card} ${isTop ? styles.cardTop : ''}`}
      style={{ animationDelay: `${(rank - 1) * 60}ms` }}
    >
      {isTop && <span className={styles.topBadge}>Top pick</span>}

      <div className={styles.cardHeader}>
        <span className={styles.cardIcon} aria-hidden="true">
          <meta.icon strokeWidth={1.75} />
        </span>
        <div className={styles.cardTitleGroup}>
          <span className={styles.cardRank}>#{rank}</span>
          <h3 className={styles.cardTitle}>{meta.label}</h3>
        </div>
        <span className={styles.cardScoreGroup}>
          <span
            className={styles.cardScore}
            aria-label={`Suitability ${score.score} out of 100`}
          >
            {score.score}
          </span>
          <span className={`${styles.bandTag} ${bandClass}`}>{bandLabel}</span>
        </span>
      </div>

      <div
        className={styles.scoreTrack}
        role="meter"
        aria-valuenow={score.score}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${meta.label} suitability`}
      >
        <div
          className={`${styles.scoreFill} ${bandClass}`}
          style={{ width: `${score.score}%` }}
        />
      </div>

      {score.reasons.length > 0 && (
        <ul className={styles.reasons}>
          {score.reasons.map((reason) => (
            <li key={reason} className={styles.reason}>
              {reason}
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}
