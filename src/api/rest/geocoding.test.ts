import { searchCities } from './geocoding';
import { ApiError } from './client';

const mockFetch = (body: unknown, ok = true, status = 200) => {
  global.fetch = jest.fn().mockResolvedValue({
    ok,
    status,
    json: async () => body,
  }) as jest.Mock;
};

describe('searchCities', () => {
  it('normalizes raw results into City objects with a display name', async () => {
    mockFetch({
      results: [
        {
          id: 2643743,
          name: 'London',
          latitude: 51.5085,
          longitude: -0.1257,
          country: 'United Kingdom',
          country_code: 'GB',
          admin1: 'England',
          timezone: 'Europe/London',
          population: 8961989,
        },
      ],
    });

    const cities = await searchCities('London');
    expect(cities).toHaveLength(1);
    expect(cities[0]).toMatchObject({
      id: 2643743,
      name: 'London',
      countryCode: 'GB',
      displayName: 'London, England, United Kingdom',
    });
  });

  it('omits missing region from the display name', async () => {
    mockFetch({
      results: [
        {
          id: 1,
          name: 'Atlantis',
          latitude: 0,
          longitude: 0,
          country: 'Nowhere',
          country_code: 'NW',
          timezone: 'UTC',
        },
      ],
    });
    const [city] = await searchCities('Atl');
    expect(city!.displayName).toBe('Atlantis, Nowhere');
  });

  it('returns an empty array when the API has no results', async () => {
    mockFetch({});
    expect(await searchCities('zzzzzz')).toEqual([]);
  });

  it('short-circuits queries shorter than 2 chars without calling the API', async () => {
    mockFetch({ results: [] });
    expect(await searchCities('L')).toEqual([]);
    expect(await searchCities('  ')).toEqual([]);
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it('throws an ApiError on a non-2xx response', async () => {
    mockFetch({}, false, 500);
    await expect(searchCities('London')).rejects.toBeInstanceOf(ApiError);
  });
});
