import { describe, expect, it } from 'vitest';

import { emptyProfile } from '../profile/types';
import type { ExportSettings } from '../../store/cv-builder';
import { createCvPdfHtml } from './pdf';

const settings: ExportSettings = {
  template: 'Classic',
  paperSize: 'A4',
  accentColor: 'teal',
  spacing: 'Comfortable',
  blackOnly: false,
  country: 'US',
  exportsUnlocked: true,
};

describe('createCvPdfHtml', () => {
  it('escapes user content and renders profile sections without a free watermark', () => {
    const profile = {
      ...emptyProfile,
      personal: {
        ...emptyProfile.personal,
        fullName: '<script>alert("name")</script>',
      },
      summary: 'Built a safer & faster service.',
      experience: [
        {
          id: 'role-1',
          title: 'Engineer',
          company: 'Example Co',
          start: '2022-01',
          end: 'Present',
          result: 'Improved reliability by 20%.',
        },
      ],
      skills: { ...emptyProfile.skills, frontend: ['React'] },
    };

    const html = createCvPdfHtml(profile, settings, 'English');

    expect(html).toContain('&lt;script&gt;alert(&quot;name&quot;)&lt;/script&gt;');
    expect(html).not.toContain('<script>');
    expect(html).toContain('Built a safer &amp; faster service.');
    expect(html).toContain('Example Co');
    expect(html).toContain('React');
    expect(html).not.toContain('CV BUILDER - FREE');
  });

  it('localizes document headings and adds a watermark when exports are locked', () => {
    const html = createCvPdfHtml(
      { ...emptyProfile, summary: 'A user-authored summary.' },
      { ...settings, country: 'German', exportsUnlocked: false },
      'Français',
    );

    expect(html).toContain('<html lang="fr">');
    expect(html).toContain('<h2>Résumé</h2>');
    expect(html).toContain('A user-authored summary.');
    expect(html).toContain('CV BUILDER - GRATUIT');
    expect(html).toContain('La photo et la date de naissance');
  });
});
