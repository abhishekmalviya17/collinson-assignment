import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  type ReactNode,
} from 'react';
import { useLocalStorage } from '@/hooks/useLocalStorage';

export type TempUnit = 'celsius' | 'fahrenheit';
export type Theme = 'dark' | 'light';

interface Settings {
  unit: TempUnit;
  theme: Theme;
  toggleUnit: () => void;
  toggleTheme: () => void;
}

// Sensible defaults so components (and tests) work without a provider.
const defaultSettings: Settings = {
  unit: 'celsius',
  theme: 'dark',
  toggleUnit: () => {},
  toggleTheme: () => {},
};

const SettingsContext = createContext<Settings>(defaultSettings);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [unit, setUnit] = useLocalStorage<TempUnit>(
    'travel-planner:unit',
    'celsius',
  );
  const [theme, setTheme] = useLocalStorage<Theme>(
    'travel-planner:theme',
    'dark',
  );

  // Reflect the theme on <html> so CSS variables switch.
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const value = useMemo<Settings>(
    () => ({
      unit,
      theme,
      toggleUnit: () =>
        setUnit((u) => (u === 'celsius' ? 'fahrenheit' : 'celsius')),
      toggleTheme: () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')),
    }),
    [unit, theme, setUnit, setTheme],
  );

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings(): Settings {
  return useContext(SettingsContext);
}
