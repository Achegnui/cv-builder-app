import { describe, expect, it } from 'vitest';

import { translateText } from './messages';

describe('translateText', () => {
  it('localizes static and count-based interface messages', () => {
    expect(translateText('Settings', 'Français')).toBe('Paramètres');
    expect(translateText('2 issues to fix', 'Français')).toBe('2 problèmes à corriger');
    expect(translateText('Your answer 3', 'Français')).toBe('Votre réponse 3');
    expect(translateText('Passwords do not match.', 'Français')).toBe(
      'Les mots de passe ne correspondent pas.',
    );
  });

  it('localizes empty-state titles and descriptions separately', () => {
    expect(translateText('No CVs yet', 'Français')).toBe('Aucun CV pour le moment');
    expect(translateText('Add one to show your experience.', 'Français')).toBe(
      'Ajoutez-en un pour présenter votre expérience.',
    );
    expect(translateText('No projects yet', 'Français')).toBe('Aucun projet pour le moment');
    expect(translateText('Your vault is empty', 'Français')).toBe('Votre coffre est vide');
  });

  it('preserves inserted user content in dynamic interface messages', () => {
    expect(
      translateText(
        'The company Example Co appears in 2 experience entries. Merge them if they describe the same continuous role.',
        'Français',
      ),
    ).toBe(
      'L’entreprise Example Co apparaît dans 2 expériences. Regroupez-les si elles décrivent un même poste continu.',
    );
    expect(translateText('User-authored text', 'Français')).toBe('User-authored text');
  });

  it('localizes time-of-day greetings with the user name', () => {
    expect(translateText('Good morning, Alex', 'Français')).toBe('Bonjour, Alex');
    expect(translateText('Good afternoon, Alex', 'Français')).toBe('Bon après-midi, Alex');
    expect(translateText('Good evening, Alex', 'Français')).toBe('Bonsoir, Alex');
  });
});
