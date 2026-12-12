import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useTranslation } from 'next-i18next';
import HomePageSection from './HomePageSection';
import styles from './grove/Journal.module.css';

export const HOME_WORLD_KEYS = ['ai', 'whv', 'travel', 'projects'] as const;
const anchors = { ai: 'technical-articles', whv: 'whv-guides', travel: 'travel-guides', projects: 'open-source' };

// Routes start at the lake and finish beneath the corresponding map pin.
const routes = {
  ai: 'M500 290 Q408 318 401 244 T260 186',
  whv: 'M500 290 C462 404 304 318 260 439',
  travel: 'M500 290 C630 289 607 455 750 461',
  projects: 'M500 290 C651 262 554 127 760 158',
};

export default function HomeContentWorlds() {
  const { t } = useTranslation('home');
  const [selected, setSelected] = useState<typeof HOME_WORLD_KEYS[number]>('ai');
  const item = `landing.worlds.items.${selected}`;
  return (
    <HomePageSection id="journal" aria-label={t('landing.worlds.aria')} className={styles.atlas}>
      <div className={styles.mapGrid}>
        <div className={styles.map}>
          <Image src="/images/home/atlas.webp" alt="" width={1672} height={941} sizes="(max-width: 900px) 100vw, 720px" />
          <svg key={selected} className={styles.route} viewBox="0 0 1000 562" preserveAspectRatio="none" aria-hidden>
            <path d={routes[selected]} pathLength="1" />
            <circle r="9" fill="#fff9cf">
              <animateMotion path={routes[selected]} dur="1s" fill="freeze" />
            </circle>
          </svg>
          {HOME_WORLD_KEYS.map(key => (
            <button key={key} data-place={key} aria-pressed={selected === key} onClick={() => setSelected(key)}>
              {t(`landing.worlds.items.${key}.title`)}
            </button>
          ))}
        </div>
        <div className={styles.legend}>
          <small>01　/　WORLD MAP</small>
          <h2>{t('adventure.atlas')}</h2>
          <div aria-live="polite">
            <h3 key={selected}>◆　{t(`${item}.title`)}</h3>
            <p>{t(`${item}.description`)}</p>
          </div>
          <div className={styles.links}>
            <a href={`#${anchors[selected]}`}>{t('adventure.jump')} ↓</a>
            <Link href={t(`${item}.href`)} prefetch={false}>{t('explore.viewAll')} ↗</Link>
          </div>
        </div>
      </div>
      <nav className={styles.index} aria-label={t('adventure.journal')}>
        {['open-source','home-about','technical-articles','whv-guides','travel-guides','consult'].map((id,i) => (
          <a href={`#${id}`} key={id}>0{i+2}　{t(`adventure.sections.${id}`)}</a>
        ))}
      </nav>
    </HomePageSection>
  );
}
