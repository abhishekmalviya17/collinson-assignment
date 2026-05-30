import type { TempUnit } from '@/context/SettingsContext';

/** Convert Celsius to the requested unit. */
export function toUnit(celsius: number, unit: TempUnit): number {
  return unit === 'fahrenheit' ? celsius * (9 / 5) + 32 : celsius;
}

/** Round to whole degrees with a unit suffix, e.g. "23°C" / "73°F". */
export function formatTemp(celsius: number, unit: TempUnit = 'celsius'): string {
  const suffix = unit === 'fahrenheit' ? '°F' : '°C';
  return `${Math.round(toUnit(celsius, unit))}${suffix}`;
}

/** Weekday + day label, e.g. "Mon 31". Falls back to the raw string on error. */
export function formatDayLabel(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    day: 'numeric',
  }).format(date);
}

/** "Today" for the first day, otherwise the weekday label. */
export function formatRelativeDay(isoDate: string, index: number): string {
  return index === 0 ? 'Today' : formatDayLabel(isoDate);
}
