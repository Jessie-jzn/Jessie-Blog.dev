import { useTranslation } from 'next-i18next';
import Link from 'next/link';
import type { Region } from './landscape';
import styles from './Grove.module.css';

export function Inventory({ onBio, onPlay }: { onBio: () => void; onPlay: () => void }) {
  const { t } = useTranslation('home');
  return (
    <div className={styles.items}>
      <button onClick={onBio} aria-haspopup="dialog">
        <svg viewBox="0 0 44 44" aria-hidden>
          <g transform="rotate(-12 22 22)">
            <path fill="#65361f" d="M7 5h28v34H7z"/>
            <path fill="#fff2b1" d="M10 30h25v6H10z"/>
            <path fill="#236960" d="M7 4h27v27H7z"/>
            <path fill="#ecb255" d="M7 4h6v27H7zM23 9l7 8-7 9-7-9z"/>
            <path fill="#87ffe6" d="M23 13l3 4-3 5-3-5z"/>
            <path fill="#e55339" d="M15 33h5v8l-3-2-2 2z"/>
          </g>
        </svg>
        {t('adventure.profile')}
      </button>
      <Link href="/projects" prefetch={false}>
        <svg viewBox="0 0 44 44" aria-hidden>
          <path fill="#aa512e" d="M3 21Q3 8 11 8H33Q41 8 41 21V36H3Z"/>
          <path fill="#68361d" d="M4 25H40V34H4Z"/>
          <path fill="#ffcf54" d="M3 18H41V23H3ZM7 9H12V36H7ZM32 9H37V36H32Z"/>
          <path fill="#fff19a" d="M16 18H28V28H16Z"/><circle cx="22" cy="23" r="1.6"/>
        </svg>
        {t('adventure.projects')}
      </Link>
      <button onClick={onPlay} aria-haspopup="dialog">
        <svg viewBox="0 0 44 44" aria-hidden>
          <path fill="#3057ae" d="M2 24Q16 3 34 8C48 12 41 33 29 34L20 34 11 42 6 36 12 30Q2 31 2 24Z"/>
          <path fill="#72bef4" stroke="none" d="M6 24Q21 6 35 11L30 14Q20 13 6 24Z"/>
          <path fill="#ffe995" d="M7 34L13 39 10 42 4 37Z"/>
          {[13,20,27,34].map((x,i) => <circle key={x} cx={x} cy={23-i*2} r="1.7"/>)}
          <circle cx="25" cy="27" r="2"/><circle cx="32" cy="25" r="2"/>
        </svg>
        {t('adventure.play')}
      </button>
    </div>
  );
}

export function MiniMap({ region, onOpen }: { region: Region; onOpen: () => void }) {
  const { t } = useTranslation('home');
  const [x, y] = { grove: [68,57], bay: [125,75], ruins: [105,24] }[region];
  return (
    <button className={styles.map} onClick={onOpen} aria-haspopup="dialog">
      <svg viewBox="0 0 164 110" aria-hidden>
        <path fill="#3bc4be66" stroke="#94e9d8" strokeWidth="2" d="M8 45L27 27 55 30 69 19 84 22 99 6 125 9 135 22 127 39 150 52 156 77 138 99 111 95 99 82 77 86 44 102 28 88 34 75 11 69Z"/>
        <path fill="none" stroke="#93e9de" strokeWidth="5" d="M27 47Q84 72 72 48T105 24M46 89L68 57 104 58 125 75 148 65"/>
        <path fill="none" stroke="#ebffe1" strokeWidth="1.5" d="M20 47L28 38 36 47 28 56ZM95 31V18H114V31ZM115 79Q124 67 134 79"/>
        <path transform={`translate(${x},${y})`} fill="#ffdf44" stroke="#703411" strokeWidth="1.5" d="M0 -13L-10 10 0 6 10 10Z"/>
      </svg>
      {t('adventure.map')} <span>↗</span>
    </button>
  );
}
