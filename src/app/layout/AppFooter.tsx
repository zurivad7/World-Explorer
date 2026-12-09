import { useTranslation } from 'react-i18next';

// Feedback address for the "Contact Me" link. Set this to the address you want
// shown publicly on the live site. Until it is a real address the footer shows a
// neutral line with no mailto, so we never ship a broken/placeholder link.
const FEEDBACK_EMAIL = 'feedback.worldexplorer@gmail.com';

/** App footer with a Contact link for feedback, suggestions and corrections. */
export function AppFooter() {
  const { t } = useTranslation();
  const email = FEEDBACK_EMAIL.trim();
  const subject = encodeURIComponent('World Explorer — feedback');

  return (
    <footer className="app-footer">
      {email ? (
        <p>
          {t('footer.prompt')}{' '}
          <a href={`mailto:${email}?subject=${subject}`}>{t('footer.contact')}</a>
        </p>
      ) : (
        <p>{t('footer.fallback')}</p>
      )}
    </footer>
  );
}
