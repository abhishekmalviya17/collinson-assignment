import type { DayWeather } from '@/lib/activities/types';
import type { Forecast } from '@/types';
import { fetchJson } from './client';

const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

const DAILY_FIELDS = [
  'temperature_2m_max',
  'temperature_2m_min',
  'precipitation_sum',
  'snowfall_sum',
  'windspeed_10m_max',
  'weathercode',
] as const;

/** Raw forecast response shape (only the fields we request). */
interface RawForecastResponse {
  timezone: string;
  current_weather: {
    temperature: number;
    windspeed: number;
    weathercode: number;
    is_day: number;
    time: string;
  };
  daily: {
    time: string[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_sum: number[];
    snowfall_sum: number[];
    windspeed_10m_max: number[];
    weathercode: number[];
  };
}

/** Map the columnar `daily` arrays into a row-per-day DayWeather[]. */
function toDays(daily: RawForecastResponse['daily']): DayWeather[] {
  return daily.time.map((date, i) => ({
    date,
    tempMax: daily.temperature_2m_max[i] ?? 0,
    tempMin: daily.temperature_2m_min[i] ?? 0,
    precipitationSum: daily.precipitation_sum[i] ?? 0,
    snowfallSum: daily.snowfall_sum[i] ?? 0,
    windSpeedMax: daily.windspeed_10m_max[i] ?? 0,
    weatherCode: daily.weathercode[i] ?? 0,
  }));
}

/** Fetch and normalize a multi-day forecast for the given coordinates. */
export async function getForecast(
  latitude: number,
  longitude: number,
  forecastDays = 7,
): Promise<Forecast> {
  const data = await fetchJson<RawForecastResponse>(FORECAST_URL, {
    latitude,
    longitude,
    daily: DAILY_FIELDS.join(','),
    current_weather: true,
    timezone: 'auto',
    forecast_days: forecastDays,
  });

  return {
    timezone: data.timezone,
    current: {
      temperature: data.current_weather.temperature,
      windSpeed: data.current_weather.windspeed,
      weatherCode: data.current_weather.weathercode,
      isDay: data.current_weather.is_day === 1,
      time: data.current_weather.time,
    },
    days: toDays(data.daily),
  };
}
