import { useState } from 'react';
import { Globe, Plane } from 'lucide-react';
import { CitySearch } from './features/city-search/CitySearch';
import {
  ForecastPanel,
  ForecastPanelSkeleton,
} from './features/forecast/ForecastPanel';
import { ActivityRecommendations } from './features/activities/ActivityRecommendations';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ErrorState } from './components/ErrorState';
import { EmptyState } from './components/EmptyState';
import { SettingsBar } from './components/SettingsBar';
import { useForecast } from './hooks/useForecast';
import { useRecentCities } from './hooks/useRecentCities';
import type { City } from './types';
import styles from './App.module.css';

export default function App() {
  const [city, setCity] = useState<City | null>(null);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const { recent, addRecent } = useRecentCities();
  const { forecast, ranking, isLoading, isError, refetch } = useForecast(city);

  const handleSelect = (next: City) => {
    setCity(next);
    setSelectedDay(null);
    addRecent(next);
  };

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <div className={styles.headerTop}>
          <span className={styles.badge}>
            <Plane className={styles.badgeIcon} aria-hidden="true" />
            Travel Planner
          </span>
          <SettingsBar />
        </div>
        <h1 className={styles.title}>
          Find the <span className={styles.titleAccent}>perfect day</span> for
          your next adventure
        </h1>
        <p className={styles.subtitle}>
          Search any city to see its forecast and activities ranked by how well
          the weather suits them.
        </p>
      </header>

      <main className={styles.main}>
        <ErrorBoundary>
          <CitySearch onSelect={handleSelect} recent={recent} />

          {!city && (
            <EmptyState
              icon={Globe}
              title="Where to next?"
              message="Search for a city above to see its weather and recommended activities."
            />
          )}

          {city && isLoading && <ForecastPanelSkeleton />}

          {city && isError && (
            <ErrorState
              title="Couldn’t load the forecast"
              message="There was a problem fetching the weather. Please try again."
              onRetry={() => refetch()}
            />
          )}

          {city && forecast && !isLoading && !isError && (
            <>
              <ForecastPanel
                forecast={forecast}
                cityName={city.name}
                region={city.admin1 ?? city.country}
                selectedDay={selectedDay}
                onSelectDay={(i) =>
                  setSelectedDay((cur) => (cur === i ? null : i))
                }
              />
              {ranking && (
                <ActivityRecommendations
                  ranking={ranking}
                  selectedDay={selectedDay}
                />
              )}
            </>
          )}
        </ErrorBoundary>
      </main>

      <footer className={styles.footer}>
        Weather &amp; geocoding by{' '}
        <a href="https://open-meteo.com" target="_blank" rel="noreferrer">
          Open-Meteo
        </a>
      </footer>
    </div>
  );
}
