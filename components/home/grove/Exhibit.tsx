import { useEffect, useRef } from 'react';
import type { Exhibit } from './relic';
import styles from './Journal.module.css';

export default function ProjectExhibit({ id }: { id: Exhibit }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    let cancelled = false;
    let dispose: (() => void) | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      import('./relic').then(({ displayRelic }) => {
        if (!cancelled) dispose = displayRelic(canvas, id);
      });
    }, { rootMargin: '150px' });
    observer.observe(canvas);
    return () => {
      cancelled = true;
      observer.disconnect();
      dispose?.();
    };
  }, [id]);
  return (
    <div className={styles.pedestal} aria-hidden>
      <span key={id} />
      <canvas ref={ref} width={540} height={540} />
    </div>
  );
}
