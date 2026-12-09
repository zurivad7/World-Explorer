import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import i18n from '@/i18n';
import { LANGUAGES, type AgeBand, type Language, type Profile } from '@/types';
import { createDefaultProfile, getProfile, saveProfile } from '@/lib/storage';

/** The active i18n language as one of our supported codes (base of e.g. "nl-NL"). */
function currentLanguage(): Language {
  const base = (i18n.resolvedLanguage || i18n.language || 'en').split('-')[0] ?? 'en';
  return (LANGUAGES as readonly string[]).includes(base) ? (base as Language) : 'en';
}

interface ProfileContextValue {
  profile: Profile | undefined;
  loading: boolean;
  /** Create/replace the local profile (used by onboarding). */
  initProfile: (ageBand: AgeBand, nickname?: string) => Promise<void>;
  updateProfile: (patch: Partial<Profile>) => Promise<void>;
}

const ProfileContext = createContext<ProfileContextValue | null>(null);

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile | undefined>(undefined);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getProfile()
      .then((p) => {
        if (!active) return;
        setProfile(p);
        // Saved language is the source of truth across sessions; apply it on load.
        if (p?.language && p.language !== currentLanguage()) void i18n.changeLanguage(p.language);
      })
      .catch(() => {
        // Local storage unavailable (e.g. private mode); the app still runs.
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const initProfile = useCallback(async (ageBand: AgeBand, nickname?: string) => {
    // Capture the language chosen during onboarding (cached by the i18n detector).
    const next: Profile = { ...createDefaultProfile(ageBand, currentLanguage()) };
    if (nickname && nickname.trim()) next.nickname = nickname.trim();
    await saveProfile(next);
    setProfile(next);
  }, []);

  const updateProfile = useCallback(
    async (patch: Partial<Profile>) => {
      setProfile((current) => {
        if (!current) return current;
        const next = { ...current, ...patch };
        void saveProfile(next);
        return next;
      });
    },
    []
  );

  const value = useMemo(
    () => ({ profile, loading, initProfile, updateProfile }),
    [profile, loading, initProfile, updateProfile]
  );

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components -- provider + its hook live together
export function useProfile(): ProfileContextValue {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error('useProfile must be used within a ProfileProvider');
  return ctx;
}
