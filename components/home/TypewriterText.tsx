import type { CSSProperties } from 'react';
import styles from './HeroMotion.module.css';

/** Keep the complete greeting available to assistive technology during the animation. */
export default function TypewriterText({ text, delay = 0 }: { text: string; delay?: number }) {
  return (
    <span aria-label={text}>
      <span aria-hidden='true'>
        {Array.from(text, (character, index) => (
          <span key={index} className={styles.character}
            style={{ '--type-delay': `${delay + index * 0.06}s` } as CSSProperties}>
            {character}
          </span>
        ))}
      </span>
    </span>
  );
}
