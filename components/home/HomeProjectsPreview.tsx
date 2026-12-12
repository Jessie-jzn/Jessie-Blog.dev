import ProjectExhibit from './grove/Exhibit';
import { useState } from 'react';
import { useTranslation } from 'next-i18next';
import Image from 'next/image';
import Link from 'next/link';
import { FiGithub, FiStar } from 'react-icons/fi';
import { OPEN_SOURCE_PROJECTS, OPEN_SOURCE_STARS_AS_OF, GITHUB_PROFILE_URL } from '@/lib/home/openSourceProjects';
import HomePageSection from './HomePageSection';
import styles from './grove/Journal.module.css';

export default function HomeProjectsPreview() {
  const { t } = useTranslation('home');
  const [selected, setSelected] = useState(0);
  const project = OPEN_SOURCE_PROJECTS[selected];

  return (
    <HomePageSection id='open-source' aria-label={t('landing.projects.aria')} className={styles.vault}>
      <small>02　/　OPEN SOURCE</small>
      <h2>{t('adventure.vault')}</h2>
      <div className={styles.inventory}>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-2">
          {OPEN_SOURCE_PROJECTS.map((project, index) => (
            <button className={styles.slot} key={project.id} onClick={() => setSelected(index)} aria-pressed={index === selected}>
              <Image src={project.image} alt="" width={280} height={160} sizes="(max-width: 768px) 40vw, 220px" />
              {t(`landing.openSource.items.${project.id}.title`)}
            </button>
          ))}
        </div>
        <ProjectExhibit id={project.id} />
        <article className={styles.detail} aria-live="polite">
          <div key={project.id}>
          <small>◆　{project.language || t('landing.openSource.guide')}　/　<FiStar aria-hidden/> {project.stars}</small>
          <h3>{t(`landing.openSource.items.${project.id}.title`)}</h3>
          <code>{project.repository}</code>
          <p>{t(`landing.openSource.items.${project.id}.description`)}</p>
          <div className={styles.links}>
            <a href={`${GITHUB_PROFILE_URL}/${project.repository}`} target="_blank" rel="noreferrer"
               className="editorial-focus inline-flex min-h-11 items-center whitespace-nowrap focus-visible:outline-ink active:translate-y-px">
              {t('landing.openSource.source')} ↗
            </a>
            <Link href="/projects">{t('landing.projects.allProjects')}</Link>
          </div>
          </div>
        </article>
      </div>
      <div className={styles.credit}>
        <a href={GITHUB_PROFILE_URL} target="_blank" rel="noreferrer"><FiGithub aria-hidden/> Jessie-jzn</a>
        {t('landing.openSource.starsAsOf', { date: OPEN_SOURCE_STARS_AS_OF })}
      </div>
    </HomePageSection>
  );
}
