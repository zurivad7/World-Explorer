import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';
import i18n from '@/i18n';

// Pin component tests to English (the default locale) regardless of the host's
// navigator language, so string assertions are deterministic.
void i18n.changeLanguage('en');

afterEach(() => {
  cleanup();
});
