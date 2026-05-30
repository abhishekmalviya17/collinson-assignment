import { formatTemp, toUnit, formatRelativeDay } from './format';

describe('toUnit', () => {
  it('returns Celsius unchanged', () => {
    expect(toUnit(20, 'celsius')).toBe(20);
  });

  it('converts Celsius to Fahrenheit', () => {
    expect(toUnit(0, 'fahrenheit')).toBe(32);
    expect(toUnit(100, 'fahrenheit')).toBe(212);
    expect(toUnit(20, 'fahrenheit')).toBe(68);
  });
});

describe('formatTemp', () => {
  it('rounds and suffixes Celsius by default', () => {
    expect(formatTemp(23.6)).toBe('24°C');
  });

  it('formats Fahrenheit when requested', () => {
    expect(formatTemp(20, 'fahrenheit')).toBe('68°F');
  });
});

describe('formatRelativeDay', () => {
  it('labels the first day as Today', () => {
    expect(formatRelativeDay('2026-05-31', 0)).toBe('Today');
  });

  it('labels later days with a weekday and day number', () => {
    const label = formatRelativeDay('2026-05-31', 2);
    expect(label).not.toBe('Today');
    expect(label).toMatch(/[A-Za-z]{3}/); // contains a weekday abbreviation
    expect(label).toMatch(/\d+/); // contains the day number
  });
});
