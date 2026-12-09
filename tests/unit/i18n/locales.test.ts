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

  it('interpolation placeholders match between English and Dutch for every key', () => {
    // e.g. home.welcomeBack uses {{name}} in both; games.quiz.score uses {{correct}}/{{total}}.
    const placeholders = (s: string) => (s.match(/\{\{[^}]+\}\}/g) ?? []).sort();
    const leaf = (obj: unknown, path: string): string => {
      const parts = path.split('.');
      let cur: unknown = obj;
      for (const p of parts) cur = (cur as Record<string, unknown>)[p];
      return cur as string;
    };
    const mismatches: string[] = [];
    for (const path of enKeys) {
      const e = leaf(en, path);
      const n = leaf(nl, path);
      if (typeof e !== 'string' || typeof n !== 'string') continue;
      const ep = placeholders(e);
      const np = placeholders(n);
      if (JSON.stringify(ep) !== JSON.stringify(np)) {
        mismatches.push(`${path}: en[${ep.join(',')}] vs nl[${np.join(',')}]`);
      }
    }
    expect(mismatches).toEqual([]);
  });
});
