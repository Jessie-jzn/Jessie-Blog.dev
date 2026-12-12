import { useTranslation } from 'next-i18next';
import { FiGithub, FiMail } from 'react-icons/fi';
import SiteConfig from '@/site.config';
import { GITHUB_PROFILE_URL } from '@/lib/home/openSourceProjects';
import HomePageSection from './HomePageSection';
import styles from './grove/Journal.module.css';

export default function HomeConsultCta() {
  const { email } = SiteConfig;
  const { t } = useTranslation('home');
  return (
    <HomePageSection id="consult" aria-label={t('landing.cta.ariaConsult')} className={styles.postOffice}>
      <div className={`${styles.letter} bg-primarySoft`}>
        <FiMail aria-hidden="true" />
        <small>07　/　FOREST POST</small>
        <h2>{t('landing.cta.title')}</h2>
        <p>{t('landing.cta.p1')}</p>
        <p>{t('landing.cta.p2')}</p>
        <div className={styles.links}>
          <a href={`mailto:${email}?subject=${encodeURIComponent(t('landing.cta.mailSubject'))}`}
            className="editorial-focus inline-flex min-h-11 items-center whitespace-nowrap focus-visible:outline-ink active:translate-y-px">
            {t('landing.cta.primaryBtn')} ↗
          </a>
          <a href={GITHUB_PROFILE_URL} target="_blank" rel="noreferrer"><FiGithub aria-hidden /> GitHub</a>
        </div>
      </div>
    </HomePageSection>
  );
}
