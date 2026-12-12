import Scenery from './grove/Scenery';
import { createQuest, gateSong, playGateNote } from './grove/quest';
import { useRef, useState, useEffect } from 'react';
import Link from 'next/link';
import { useTranslation } from 'next-i18next';
import { FiGithub, FiMail, FiVolume2, FiVolumeX, FiX } from 'react-icons/fi';
import { GITHUB_PROFILE_URL } from '@/lib/home/openSourceProjects';
import { Inventory, MiniMap } from './grove/Inventory';
import { keys, useMusic } from './grove/music';
import type { Region } from './grove/landscape';
import styles from './grove/Grove.module.css';

const areas = [
  { id: 'grove', name: 'Grove', route: '/technical', song: '0320' },
  { id: 'bay', name: 'Bay', route: '/travel', song: '1421' },
  { id: 'ruins', name: 'Ruins', route: '/projects', song: '4034' },
] as const;
type Panel = 'profile' | 'map' | 'play';

export default function HomeHero({ email }: { email: string }) {
  const { t } = useTranslation('home');
  const [region, setRegion] = useState<Region>('grove');
  const [panel, setPanel] = useState<Panel>('map');
  const [notes, setNotes] = useState('');
  const [quest] = useState(createQuest);
  const [playing, setPlaying] = useState(false);
  const [phrase, setPhrase] = useState(0);
  const [score, setScore] = useState(0);
  const [won, setWon] = useState(false);
  const hero = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const music = useMusic();
  const current = areas.find(area => area.id === region)!;
  const headline = t('landing.hero.headline', { returnObjects: true }) as string[];
  const paragraphs = t('landing.hero.paragraphs', { returnObjects: true }) as string[];

  function explore(active: boolean) {
    const canvas = hero.current?.querySelector('canvas');
    if (active && canvas?.style.opacity !== '1') return open('map');
    Object.assign(quest, createQuest(), { active });
    quest.update = (count, finished) => {
      setScore(count);
      setWon(finished);
      if (music.playing) music.note(finished ? 4 : count);
    };
    setPhrase(0);
    setScore(0);
    setWon(false);
    setPlaying(active);
    if (active) window.scrollTo(0, 0);
    canvas?.dispatchEvent(new Event('quest'));
  }

  function perform(index: number) {
    if (!quest.won || quest.opened) return;
    music.note(index);
    playGateNote(quest, index);
    setPhrase(quest.phrase);
  }

  useEffect(() => {
    if (!playing) return;
    const controls: Record<string, string> = {
      KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down',
      KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', Space: 'jump',
    };
    const release = () => quest.keys.clear();
    function key(e: KeyboardEvent) {
      if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
      if (e.code === 'Escape') {
        hero.current?.querySelector<HTMLButtonElement>('[data-exit]')?.click();
        return;
      }
      if (quest.won) {
        const index = ['KeyA','ArrowLeft','ArrowDown','ArrowUp','ArrowRight'].indexOf(e.code);
        if (index >= 0) {
          e.preventDefault();
          if (e.type === 'keydown' && !e.repeat) {
            hero.current?.querySelector<HTMLButtonElement>(`[data-tone="${index}"]`)?.click();
          }
        }
        return;
      }
      const action = controls[e.code];
      if (!action) return;
      e.preventDefault();
      if (e.type === 'keyup') quest.keys.delete(action);
      else if (!e.repeat) quest.keys.add(action);
    }
    window.addEventListener('keydown', key);
    window.addEventListener('keyup', key);
    window.addEventListener('blur', release);
    return () => {
      release();
      window.removeEventListener('keydown', key);
      window.removeEventListener('keyup', key);
      window.removeEventListener('blur', release);
    };
  }, [playing, quest]);

  function open(next: Panel) {
    setNotes('');
    setPanel(next);
    dialog.current?.showModal();
  }
  function visit(id: Region) {
    setRegion(id);
    dialog.current?.close();
  }
  function play(index: number) {
    music.note(index);
    const sequence = (notes + index).slice(-4);
    setNotes(sequence);
    const match = areas.find(area => area.song === sequence);
    if (match) visit(match.id);
  }

  return (
    <section ref={hero} className={styles.hero} data-region={region} data-playing={playing}>
      <Scenery region={region} quest={quest} />
      <div className={styles.veil} aria-hidden />
      <div className={styles.dust} aria-hidden>
        {Array.from({ length: 48 }, (_, i) => (
          <i key={i} style={{ left: (i * 37 % 101) + '%', top: (i * i * 7 % 97) + '%',
            animationDelay: -i * .39 + 's' }} />
        ))}
      </div>
      {!playing && (
        <div className={styles.wind} aria-hidden>
          {Array.from({ length: 14 }, (_, i) => (
            <i key={i} style={{
              left: (i * 43 % 114) + '%', width: 9 + (i * 7 % 16),
              animationDuration: 8 + i % 6 + 's', animationDelay: -i * 2.71 + 's',
            }} />
          ))}
        </div>
      )}
      <div className={styles.life} aria-hidden>
        {[1,2,3,4,5].map(i => (
          <svg key={i} viewBox="0 0 32 30">
            <path fill="#ef3443" stroke="#fff5ca" strokeWidth="2" d="M16 28Q-4 14 3 5Q9 -2 16 6Q24 -2 29 5Q36 14 16 28Z"/>
            <path fill="#ffadb0" d="M5 12Q5 3 13 7Z"/>
          </svg>
        ))}
        <div />
      </div>
      <Inventory onBio={() => open('profile')} onPlay={() => open('play')} />
      <div className={styles.copy}>
        <p className={styles.kicker}>✦　{t('adventure.journal')}</p>
        <h1 aria-live="polite">Jessie’s <em key={region}>{current.name}</em></h1>
        <p className={styles.tagline}>{t(`adventure.${region}.intro`)}</p>
        <div className={styles.actions}>
          <button onClick={() => explore(true)}>
            <b>A</b>{t('adventure.explore')} <span>▸</span>
          </button>
          <Link href='/post' prefetch={false} className="motion-reduce:transition-none">
            {t('landing.hero.secondaryCta')} ↗
          </Link>
        </div>
      </div>
      <Link data-portal="" href={current.route} prefetch={false} className={styles.portal} aria-label={t(`adventure.${region}.link`)}>
        <span>{t(`adventure.${region}.link`)} ↗</span>
      </Link>
      <button className={styles.audio} onClick={music.toggle} aria-pressed={music.playing}>
        {music.playing ? <FiVolume2/> : <FiVolumeX/>}{t(music.playing ? 'adventure.soundOn' : 'adventure.soundOff')}
      </button>
      <a className={styles.scroll} href="#journal">{t('adventure.scroll')}<span>⌄</span></a>
      <MiniMap region={region} onOpen={() => open('map')} />

      {playing && (
        <div className={styles.hud}>
          <button data-exit onClick={() => explore(false)}>×　{t('adventure.exit')}</button>
          <div className={styles.objective} role="status">
            <strong key={score}>{gateSong.map((note,i) => (
              <span key={note} data-found={i < score}>♪</span>
            ))}</strong>
            {t(quest.opened ? 'adventure.won' : won ? 'adventure.perform' :
              score === 3 ? 'adventure.gate' : 'adventure.collect')}
          </div>
          {quest.opened ? (
            <button className={styles.reward} onClick={() => { explore(false); open('map'); }}>
              {t('adventure.map')}　▶
            </button>
          ) : won ? (
            <div className={styles.song} role="group" aria-label={t('adventure.perform')}>
              {gateSong.map((note,i) => (
                <button key={note} data-tone={note} data-played={i < phrase}
                  aria-current={i === phrase ? 'step' : undefined} onClick={() => perform(note)}>
                  {keys[note]}
                </button>
              ))}
            </div>
          ) : (
            <>
              <div className={styles.location}>{t(`adventure.${region}.name`)}</div>
              <p>{t('adventure.controls')}</p>
              {['up','left','down','right','jump'].map((action, index) => (
                <button key={action} data-key={action}
                  onPointerDown={e => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    quest.keys.add(action);
                  }}
                  onLostPointerCapture={() => quest.keys.delete(action)}
                  onContextMenu={e => e.preventDefault()}>
                  {['↑','←','↓','→', t('adventure.leap')][index]}
                </button>
              ))}
            </>
          )}
        </div>
      )}
      <dialog ref={dialog} className={styles.dialog} aria-labelledby="panel-title"
        onKeyDown={e => {
          if (panel !== 'play' || e.altKey || e.ctrlKey || e.metaKey) return;
          const index = ['a','arrowleft','arrowdown','arrowup','arrowright'].indexOf(e.key.toLowerCase());
          if (index >= 0) {
            e.preventDefault();
            if (!e.repeat) play(index);
          }
        }}>
        <button className={styles.close} aria-label={t('adventure.close')} onClick={() => dialog.current?.close()}><FiX/></button>
        <h2 id="panel-title">✦　{t(`adventure.${panel}`)}</h2>
        {panel === 'profile' ? (
          <>
            {headline.map((line, i) => <strong key={`headline-${i}`}>{line}</strong>)}
            {paragraphs.map((line, idx) => <p key={`paragraph-${idx}`}>{line}</p>)}
            <div className={styles.contacts}>
              <a href={GITHUB_PROFILE_URL} target="_blank" rel="noreferrer"><FiGithub/>GitHub</a>
              <a href={`mailto:${email}?subject=${encodeURIComponent(t('landing.hero.primaryMailSubject'))}`}><FiMail/>{t('landing.hero.primaryCta')}</a>
              <Link href="/about">{t('landing.profile.more')} ↗</Link>
            </div>
          </>
        ) : (
          <>
            <p>{t(panel === 'play' ? 'adventure.instructions' : 'adventure.drag')}</p>
            {panel === 'play' && (
              <>
                <div className={styles.keys}>
                  {keys.map((key, i) => <button key={key} onClick={() => play(i)}>{key}</button>)}
                </div>
                <output className={styles.staff} aria-live="polite">
                  {notes.split('').map((n,i) => (
                    <span key={i + n} style={{ top: 51 - Number(n)*8 }}>{keys[Number(n)]}</span>
                  ))}
                </output>
              </>
            )}
            {areas.map(area => (
              <div className={styles.row} key={area.id}>
                {panel === 'play' ? (
                  <><span>{t(`adventure.${area.id}.name`)}</span>
                    <strong>{area.song.split('').map(n => keys[Number(n)]).join('　')}</strong></>
                ) : (
                  <>
                    <button onClick={() => visit(area.id)} aria-pressed={region === area.id}>
                      {region === area.id ? '◆' : '◇'}　{t(`adventure.${area.id}.name`)}
                    </button>
                    <Link href={area.route} prefetch={false}>{t(`adventure.${area.id}.link`)} ↗</Link>
                  </>
                )}
              </div>
            ))}
          </>
        )}
      </dialog>
    </section>
  );
}
