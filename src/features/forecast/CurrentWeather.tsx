import { Wind } from 'lucide-react';
import type { CurrentWeather as CurrentWeatherType } from '@/types';
import { getWeatherLabel } from '@/lib/activities/weatherCodes';
import { getWeatherIcon } from '@/lib/activities/weatherIcons';
import { formatTemp } from '@/lib/format';
import { useSettings } from '@/context/SettingsContext';
import styles from './ForecastPanel.module.css';

interface CurrentWeatherProps {
  current: CurrentWeatherType;
  cityName: string;
  region?: string;
}

/** Headline current-conditions block for the selected city. */
export function CurrentWeather({
  current,
  cityName,
  region,
}: CurrentWeatherProps) {
  const { unit } = useSettings();
  const WeatherIcon = getWeatherIcon(current.weatherCode, current.isDay);

  return (
    <div className={styles.current}>
      <WeatherIcon className={styles.currentIcon} strokeWidth={1.5} aria-hidden="true" />
      <div>
        <h2 className={styles.currentCity}>
          {cityName}
          {region && <span className={styles.currentRegion}> · {region}</span>}
        </h2>
        <p className={styles.currentTemp}>
          {formatTemp(current.temperature, unit)}
        </p>
        <p className={styles.currentMeta}>
          {getWeatherLabel(current.weatherCode)}
          <span className={styles.metaDot} aria-hidden="true">
            ·
          </span>
          <Wind className={styles.metaIcon} aria-hidden="true" />
          {Math.round(current.windSpeed)} km/h
        </p>
      </div>
    </div>
  );
}
