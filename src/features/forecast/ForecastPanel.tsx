import type { Forecast } from '@/types';
import { Skeleton } from '@/components/Skeleton';
import { CurrentWeather } from './CurrentWeather';
import { DailyForecastCard } from './DailyForecastCard';
import styles from './ForecastPanel.module.css';

interface ForecastPanelProps {
  forecast: Forecast;
  cityName: string;
  region?: string;
  selectedDay?: number | null;
  onSelectDay?: (index: number) => void;
}

/** Current conditions + the 7-day outlook for the selected city. */
export function ForecastPanel({
  forecast,
  cityName,
  region,
  selectedDay = null,
  onSelectDay,
}: ForecastPanelProps) {
  return (
    <section
      className={styles.panel}
      aria-label={`Weather forecast for ${cityName}`}
    >
      <CurrentWeather
        current={forecast.current}
        cityName={cityName}
        region={region}
      />

      <h3 className={styles.heading}>
        7-day outlook
        {onSelectDay && (
          <span className={styles.headingHint}>tap a day to see activities</span>
        )}
      </h3>
      <ul className={styles.dayStrip}>
        {forecast.days.map((day, i) => (
          <DailyForecastCard
            key={day.date}
            day={day}
            index={i}
            isSelected={selectedDay === i}
            onSelect={onSelectDay}
          />
        ))}
      </ul>
    </section>
  );
}

/** Skeleton placeholder shown while the forecast loads. */
export function ForecastPanelSkeleton() {
  return (
    <section
      className={styles.panel}
      aria-busy="true"
      aria-label="Loading forecast"
    >
      <div className={styles.current}>
        <Skeleton width="3.5rem" height="3.5rem" radius="50%" />
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <Skeleton width="8rem" height="1.25rem" />
          <Skeleton width="5rem" height="2rem" />
          <Skeleton width="10rem" height="0.9rem" />
        </div>
      </div>
      <ul className={styles.dayStrip}>
        {Array.from({ length: 7 }).map((_, i) => (
          <li key={i}>
            <div className={styles.dayCard}>
              <Skeleton width="3rem" height="0.8rem" />
              <Skeleton width="2rem" height="2rem" radius="50%" />
              <Skeleton width="3.5rem" height="0.9rem" />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
