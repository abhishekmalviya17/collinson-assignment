import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CitySearch } from './CitySearch';
import { renderWithClient } from '@/test/renderWithClient';
import * as geocoding from '@/api/rest/geocoding';
import type { City } from '@/types';

jest.mock('@/api/rest/geocoding');
const mockedSearch = geocoding.searchCities as jest.MockedFunction<
  typeof geocoding.searchCities
>;

// Generous timeout so the 300ms debounce + query resolution never flakes
// under full-suite load.
const FIND = { timeout: 3000 } as const;

const LONDON: City = {
  id: 1,
  name: 'London',
  country: 'United Kingdom',
  countryCode: 'GB',
  admin1: 'England',
  latitude: 51.5,
  longitude: -0.12,
  timezone: 'Europe/London',
  displayName: 'London, England, United Kingdom',
};

describe('CitySearch', () => {
  it('debounces input and renders suggestions', async () => {
    mockedSearch.mockResolvedValue([LONDON]);
    const user = userEvent.setup();
    renderWithClient(<CitySearch onSelect={jest.fn()} />);

    await user.type(screen.getByRole('combobox'), 'Lon');

    expect(await screen.findByRole('option', {}, FIND)).toHaveTextContent(
      'London',
    );
    expect(mockedSearch).toHaveBeenCalledWith('Lon', expect.any(Number));
  });

  it('does not search for queries shorter than 2 characters', async () => {
    mockedSearch.mockResolvedValue([]);
    const user = userEvent.setup();
    renderWithClient(<CitySearch onSelect={jest.fn()} />);

    await user.type(screen.getByRole('combobox'), 'L');
    await new Promise((r) => setTimeout(r, 400)); // let any debounce fire
    expect(mockedSearch).not.toHaveBeenCalled();
  });

  it('selects a city on click and calls onSelect', async () => {
    mockedSearch.mockResolvedValue([LONDON]);
    const onSelect = jest.fn();
    const user = userEvent.setup();
    renderWithClient(<CitySearch onSelect={onSelect} />);

    await user.type(screen.getByRole('combobox'), 'Lon');
    await user.click(await screen.findByRole('option', {}, FIND));

    expect(onSelect).toHaveBeenCalledWith(
      expect.objectContaining({ id: LONDON.id, name: 'London' }),
    );
  });

  it('supports keyboard selection with ArrowDown + Enter', async () => {
    mockedSearch.mockResolvedValue([LONDON]);
    const onSelect = jest.fn();
    const user = userEvent.setup();
    renderWithClient(<CitySearch onSelect={onSelect} />);

    const input = screen.getByRole('combobox');
    await user.type(input, 'Lon');
    await screen.findByRole('option', {}, FIND);
    await user.keyboard('{ArrowDown}{Enter}');

    expect(onSelect).toHaveBeenCalledWith(
      expect.objectContaining({ id: LONDON.id, name: 'London' }),
    );
  });

  it('shows an empty state when there are no matches', async () => {
    mockedSearch.mockResolvedValue([]);
    const user = userEvent.setup();
    renderWithClient(<CitySearch onSelect={jest.fn()} />);

    await user.type(screen.getByRole('combobox'), 'zzzz');
    await waitFor(
      () => expect(screen.getByText(/no cities match/i)).toBeInTheDocument(),
      FIND,
    );
  });

  it('shows an error message when the search fails', async () => {
    mockedSearch.mockRejectedValue(new Error('boom'));
    const user = userEvent.setup();
    renderWithClient(<CitySearch onSelect={jest.fn()} />);

    await user.type(screen.getByRole('combobox'), 'Lon');
    await waitFor(
      () => expect(screen.getByRole('alert')).toHaveTextContent(/couldn’t load/i),
      FIND,
    );
  });
});
