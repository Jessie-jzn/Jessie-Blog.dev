import { useEffect, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import Image from 'next/image';
import { useTranslation } from 'next-i18next';
import styles from './HeroMotion.module.css';

const portraitSizes = '(max-width: 767px) 264px, 312px';

export default function HeroPortrait() {
  const { t } = useTranslation('home');
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const [portraitLoaded, setPortraitLoaded] = useState(false);

  useEffect(() => {
    const portrait = ref.current;
    if (!portrait || typeof IntersectionObserver === 'undefined') return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let inView = false;
    const update = () => setActive(inView && !document.hidden && !reducedMotion.matches);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    });
    observer.observe(portrait);
    document.addEventListener('visibilitychange', update);
    reducedMotion.addEventListener('change', update);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', update);
      reducedMotion.removeEventListener('change', update);
    };
  }, []);

  const resetPointer = (event: PointerEvent<HTMLDivElement>) => {
    const { style } = event.currentTarget;
    style.removeProperty('--portrait-x');
    style.removeProperty('--portrait-y');
    style.removeProperty('--portrait-rotation');
  };

  const followPointer = (event: PointerEvent<HTMLDivElement>) => {
    if (!active || event.pointerType === 'touch') return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const horizontal = (event.clientX - bounds.left) / bounds.width - 0.5;
    const vertical = (event.clientY - bounds.top) / bounds.height - 0.5;
    const { style } = event.currentTarget;
    style.setProperty('--portrait-x', `${horizontal * 7}px`);
    style.setProperty('--portrait-y', `${vertical * 4}px`);
    style.setProperty('--portrait-rotation', `${horizontal * 2}deg`);
  };

  return (
    <div ref={ref} className={styles.portrait} data-active={active}
      onPointerMove={followPointer} onPointerLeave={resetPointer}>
      <div className={styles.pointerLayer}>
        <div className={styles.breathing}>
          <Image src='/images/home/jessie-editorial.webp' alt={t('landing.hero.portraitAlt')} fill priority sizes={portraitSizes} className='object-contain' onLoad={() => setPortraitLoaded(true)} />
          {active && portraitLoaded && (
            <div className={styles.blink} aria-hidden='true'>
              <Image src='/images/home/jessie-blink.webp' alt='' fill sizes={portraitSizes} className='object-contain' />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
