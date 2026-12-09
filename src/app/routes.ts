import type { GameMode } from '@/types';

/** Central route table so navigation stays type-safe and screens map 1:1 to PRD §13. */
export const paths = {
  home: '/', // S01
  onboarding: '/onboarding', // S02
  map: '/map', // S03
  country: (id: string) => `/country/${id}`, // S04
  countryPattern: '/country/:id',
  play: '/play', // S05 Game Hub
  game: (mode: GameMode) => `/play/${mode}`, // S06 / S07
  gamePattern: '/play/:mode',
  dailyChallenge: '/play/daily', // FR-015
  playCountry: (id: string) => `/play/country/${id}`, // per-country quiz
  playCountryPattern: '/play/country/:countryId',
  speedRun: '/play/speed', // Speed Run hub (8+)
  speedRunGame: (kind: string) => `/play/speed/${kind}`,
  speedRunPattern: '/play/speed/:kind',
  speedRunLetters: '/play/speed/letters/game', // Country Letters (its own screen)
  speedRunLengths: '/play/speed/lengths/game', // Letter Count Blitz (its own screen)
  speedRunCapitals: '/play/speed/capitals/game', // Capital Letters (its own screen)
  passport: '/passport', // S08
  achievements: '/achievements', // S09
  progress: '/progress', // S10
  settings: '/settings', // S11
} as const;

export interface NavItem {
  to: string;
  /** i18n key under "nav" (e.g. "home"); also the English fallback label source. */
  key: string;
  /** English label — the fallback if a translation is missing. */
  label: string;
  icon: string;
}

/** Primary bottom/side navigation (kept short and uncluttered per PRD S01). */
export const primaryNav: NavItem[] = [
  { to: paths.home, key: 'home', label: 'Home', icon: '🏠' },
  { to: paths.map, key: 'explore', label: 'Explore', icon: '🗺️' },
  { to: paths.play, key: 'play', label: 'Play', icon: '🎮' },
  { to: paths.passport, key: 'passport', label: 'Passport', icon: '🛂' },
  { to: paths.settings, key: 'settings', label: 'Settings', icon: '⚙️' },
];
