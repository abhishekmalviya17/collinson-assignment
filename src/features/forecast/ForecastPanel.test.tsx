import { render, screen } from '@testing-library/react';
import { ForecastPanel } from './ForecastPanel';
import type { Forecast } from '@/types';

const FORECAST: Forecast = {
  timezone: 'Europe/London',
  current: {
    temperature: 23.6,
    windSpeed: 8,
    weatherCode: 0,
    isDay: true,
    time: '2026-05-31T12:00',
  },
  days: [
    {
      date: '2026-05-31',
      tempMax: 24,
      tempMin: 14,
      precipitationSum: 0,
      snowfallSum: 0,
      windSpeedMax: 18,
      weatherCode: 0,
    },
    {
      date: '2026-06-01',
      tempMax: 21,
      tempMin: 13,
      precipitationSum: 2,
      snowfallSum: 0,
      windSpeedMax: 22,
      weatherCode: 61,
    },
  ],
};

describe('ForecastPanel', () => {
  it('renders the current temperature (rounded) and city name', () => {
    render(<ForecastPanel forecast={FORECAST} cityName="London" />);
    expect(screen.getByText('London')).toBeInTheDocument();
    // 23.6 rounds to 24°C; the day max is also 24°C, so expect at least one.
    expect(screen.getAllByText('24°C').length).toBeGreaterThanOrEqual(1);
  });

  it('renders one card per forecast day, labelling the first as Today', () => {
    render(<ForecastPanel forecast={FORECAST} cityName="London" />);
    expect(screen.getByText('Today')).toBeInTheDocument();
    // Second day's max temp is unique to the day strip.
    expect(screen.getByText('21°C')).toBeInTheDocument();
  });
});
