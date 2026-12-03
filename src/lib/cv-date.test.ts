import { describe, expect, it } from 'vitest';

import { getCvEditedLabel } from './cv-date';

describe('getCvEditedLabel', () => {
  it('formats today, recent, and older edit dates', () => {
    const now = new Date(2026, 0, 10, 12);

    expect(getCvEditedLabel(new Date(2026, 0, 10, 8).toISOString(), now)).toBe('Edited today');
    expect(getCvEditedLabel(new Date(2026, 0, 8, 8).toISOString(), now)).toBe('Edited 2 days ago');
    expect(getCvEditedLabel(new Date(2026, 0, 2, 8).toISOString(), now)).toBe('Edited last week');
  });

  it('reports an invalid timestamp instead of throwing', () => {
    expect(getCvEditedLabel('invalid date')).toBe('Edited recently');
  });
});
