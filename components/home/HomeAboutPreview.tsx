import Link from 'next/link';
import { useTranslation } from 'next-i18next';
import { FiCode, FiBriefcase, FiMonitor } from 'react-icons/fi';
import HomePageSection from './HomePageSection';
import HeroPortrait from './HeroPortrait';
import styles from './grove/Journal.module.css';

const journey = [
  { id: 'frontend', Icon: FiCode },
  { id: 'whv', Icon: FiBriefcase },
  { id: 'ai', Icon: FiMonitor },
] as const;
const skills = ['React', 'Next.js', 'TypeScript', 'Node.js', 'Agents', 'RAG'];

export default function HomeAboutPreview() {
  const { t } = useTranslation('home');
  return (
    <HomePageSection id="home-about" aria-label={t('landing.profile.title')} className={styles.profile}>
      <div className={styles.character}>
        <div className={styles.portrait}>
          <HeroPortrait />
          <strong>Jessie　·　8+ {t('landing.profile.experience')}</strong>
        </div>
        <div>
          <small>03　/　TRAVELER PROFILE</small>
          <h2>{t('landing.profile.title')}</h2>
          <ol>
            {journey.map(({ id, Icon }) => (
              <li key={id}>
                <Icon aria-hidden />
                <div><h3>{t(`landing.profile.journey.${id}.title`)}</h3>
                  <p>{t(`landing.profile.journey.${id}.description`)}</p></div>
              </li>
            ))}
          </ol>
          <ul aria-label={t('landing.profile.skills')}>
            {skills.map(skill => <li key={skill}>{skill}</li>)}
          </ul>
          <Link href="/about">{t('landing.profile.more')} ↗</Link>
        </div>
      </div>
    </HomePageSection>
  );
}
