/**
 * WMO weather interpretation codes used by Open-Meteo.
 * https://open-meteo.com/en/docs#weathervariables
 */
export const WEATHER_CODE_LABELS: Record<number, string> = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Fog',
  48: 'Depositing rime fog',
  51: 'Light drizzle',
  53: 'Moderate drizzle',
  55: 'Dense drizzle',
  56: 'Light freezing drizzle',
  57: 'Dense freezing drizzle',
  61: 'Slight rain',
  63: 'Moderate rain',
  65: 'Heavy rain',
  66: 'Light freezing rain',
  67: 'Heavy freezing rain',
  71: 'Slight snowfall',
  73: 'Moderate snowfall',
  75: 'Heavy snowfall',
  77: 'Snow grains',
  80: 'Slight rain showers',
  81: 'Moderate rain showers',
  82: 'Violent rain showers',
  85: 'Slight snow showers',
  86: 'Heavy snow showers',
  95: 'Thunderstorm',
  96: 'Thunderstorm with slight hail',
  99: 'Thunderstorm with heavy hail',
};

/** Safe label lookup with a sensible fallback. */
export function getWeatherLabel(code: number): string {
  return WEATHER_CODE_LABELS[code] ?? 'Unknown';
}

/** Clear or mainly clear skies (codes 0–1). */
export function isClearSky(code: number): boolean {
  return code === 0 || code === 1;
}

/** Any drizzle, rain, showers, or thunderstorm (codes 51–82, 95–99). */
export function isRainy(code: number): boolean {
  return (code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95;
}

/** Any snowfall, snow grains, or snow showers (codes 71–77, 85–86). */
export function isSnowy(code: number): boolean {
  return (code >= 71 && code <= 77) || code === 85 || code === 86;
}
