import { describe, expect, it } from 'vitest';

import { getGreeting } from './greeting';

describe('getGreeting', () => {
  it.each([
    [4, 59, 'Good evening'],
    [5, 0, 'Good morning'],
    [11, 59, 'Good morning'],
    [12, 0, 'Good afternoon'],
    [16, 59, 'Good afternoon'],
    [17, 0, 'Good evening'],
  ])('uses the device-time greeting at %i:%i', (hour, minute, expected) => {
    expect(getGreeting(null, new Date(2026, 0, 1, hour, minute))).toBe(expected);
  });

  it('adds only the trimmed first name when available', () => {
    const date = new Date(2026, 0, 1, 8);

    expect(getGreeting('  Alex Morgan  ', date)).toBe('Good morning, Alex');
    expect(getGreeting('', date)).toBe('Good morning');
  });
});
