import { Moon, Sun } from 'lucide-react';
import { useSettings } from '@/context/SettingsContext';
import styles from './SettingsBar.module.css';

/** Compact toggles for temperature unit and color theme. */
export function SettingsBar() {
  const { unit, theme, toggleUnit, toggleTheme } = useSettings();

  return (
    <div className={styles.bar}>
      <button
        type="button"
        className={styles.toggle}
        onClick={toggleUnit}
        aria-label={`Switch to ${unit === 'celsius' ? 'Fahrenheit' : 'Celsius'}`}
        title="Toggle temperature unit"
      >
        <span className={unit === 'celsius' ? styles.active : ''}>°C</span>
        <span className={styles.divider} aria-hidden="true">
          /
        </span>
        <span className={unit === 'fahrenheit' ? styles.active : ''}>°F</span>
      </button>

      <button
        type="button"
        className={styles.iconToggle}
        onClick={toggleTheme}
        aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
        title="Toggle theme"
      >
        {theme === 'dark' ? (
          <Sun className={styles.themeIcon} aria-hidden="true" />
        ) : (
          <Moon className={styles.themeIcon} aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
