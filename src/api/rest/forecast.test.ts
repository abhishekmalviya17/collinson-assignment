import { getForecast } from './forecast';

const RAW = {
  timezone: 'Europe/London',
  current_weather: {
    temperature: 23.8,
    windspeed: 8.3,
    weathercode: 3,
    is_day: 0,
    time: '2026-05-30T22:00',
  },
  daily: {
    time: ['2026-05-30', '2026-05-31'],
    temperature_2m_max: [24, 22],
    temperature_2m_min: [14, 13],
    precipitation_sum: [0, 1.2],
    snowfall_sum: [0, 0],
    windspeed_10m_max: [18, 20],
    weathercode: [3, 61],
  },
};

describe('getForecast', () => {
  beforeEach(() => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => RAW,
    }) as jest.Mock;
  });

  it('maps current weather, converting is_day to a boolean', async () => {
    const forecast = await getForecast(51.5, -0.12);
    expect(forecast.current).toEqual({
      temperature: 23.8,
      windSpeed: 8.3,
      weatherCode: 3,
      isDay: false,
      time: '2026-05-30T22:00',
    });
  });

  it('maps columnar daily arrays into a row-per-day DayWeather list', async () => {
    const forecast = await getForecast(51.5, -0.12);
    expect(forecast.days).toHaveLength(2);
    expect(forecast.days[1]).toEqual({
      date: '2026-05-31',
      tempMax: 22,
      tempMin: 13,
      precipitationSum: 1.2,
      snowfallSum: 0,
      windSpeedMax: 20,
      weatherCode: 61,
    });
  });

  it('passes coordinates through to the request URL', async () => {
    await getForecast(40.71, -74.01);
    const calledUrl = (global.fetch as jest.Mock).mock.calls[0][0] as string;
    expect(calledUrl).toContain('latitude=40.71');
    expect(calledUrl).toContain('longitude=-74.01');
  });
});
