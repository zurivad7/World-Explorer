import { describe, expect, it } from 'vitest';
import en from '@/i18n/locales/en.json';
import nl from '@/i18n/locales/nl.json';

/** Every leaf key path in an object, e.g. "onboarding.age.5-7". */
function keyPaths(obj: unknown, prefix = ''): string[] {
  if (obj === null || typeof obj !== 'object') return [prefix];
  return Object.entries(obj as Record<string, unknown>).flatMap(([k, v]) =>
    keyPaths(v, prefix ? `${prefix}.${k}` : k)
  );
}

describe('i18n locale resources', () => {
  const enKeys = keyPaths(en).sort();
  const nlKeys = keyPaths(nl).sort();

  it('Dutch has exactly the same keys as English (no missing or extra translations)', () => {
    expect(nlKeys).toEqual(enKeys);
  });

  it('no Dutch value is left empty', () => {
    const empties: string[] = [];
    const walk = (o: Record<string, unknown>, p = ''): void => {
      for (const [k, v] of Object.entries(o)) {
        const path = p ? `${p}.${k}` : k;
        if (typeof v === 'string') {
          if (v.trim() === '') empties.push(path);
        } else if (v && typeof v === 'object') {
          walk(v as Record<string, unknown>, path);
        }
      }
    };
    walk(nl as Record<string, unknown>);
    expect(empties).toEqual([]);
  });

  it('interpolation placeholders match between English and Dutch', () => {
    // e.g. home.welcomeBack uses {{name}} in both.
    const placeholders = (s: string) => (s.match(/\{\{[^}]+\}\}/g) ?? []).sort();
    expect(placeholders(nl.home.welcomeBack)).toEqual(placeholders(en.home.welcomeBack));
  });
});
