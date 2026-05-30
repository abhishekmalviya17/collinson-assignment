import type { DayWeather } from '@/lib/activities/types';
import { getWeatherLabel } from '@/lib/activities/weatherCodes';
import { getWeatherIcon } from '@/lib/activities/weatherIcons';
import { formatRelativeDay, formatTemp } from '@/lib/format';
import { useSettings } from '@/context/SettingsContext';
import styles from './ForecastPanel.module.css';

interface DailyForecastCardProps {
  day: DayWeather;
  index: number;
  isSelected?: boolean;
  onSelect?: (index: number) => void;
}

/** Compact, selectable card for a single day in the forecast strip. */
export function DailyForecastCard({
  day,
  index,
  isSelected = false,
  onSelect,
}: DailyForecastCardProps) {
  const { unit } = useSettings();
  const interactive = Boolean(onSelect);
  const DayIcon = getWeatherIcon(day.weatherCode);

  return (
    <li>
      <button
        type="button"
        className={`${styles.dayCard} ${isSelected ? styles.dayCardActive : ''}`}
        onClick={() => onSelect?.(index)}
        aria-pressed={interactive ? isSelected : undefined}
        disabled={!interactive}
        title={getWeatherLabel(day.weatherCode)}
      >
        <span className={styles.dayLabel}>
          {formatRelativeDay(day.date, index)}
        </span>
        <DayIcon className={styles.dayIcon} strokeWidth={1.75} aria-hidden="true" />
        <span className={styles.dayTemps}>
          <strong>{formatTemp(day.tempMax, unit)}</strong>{' '}
          <span className={styles.dayTempMin}>
            {formatTemp(day.tempMin, unit)}
          </span>
        </span>
      </button>
    </li>
  );
}
