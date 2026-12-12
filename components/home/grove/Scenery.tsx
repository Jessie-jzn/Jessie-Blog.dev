import { useEffect, useRef } from 'react';
import type { Quest } from './quest';
import type { Region } from './landscape';
import styles from './Grove.module.css';

export default function Scenery({ region, voyage = false, quest }: { region: Region; voyage?: boolean; quest?: Quest }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let cancelled = false;
    let dispose: (() => void) | undefined;
    const surface = canvas.current!;
    const load = () => import('./renderer').then(({ renderLandscape }) => {
      if (!cancelled) dispose = renderLandscape(surface, region, voyage, quest);
    });
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      void load();
    }, { rootMargin: '300px' });
    observer.observe(surface);
    return () => {
      observer.disconnect();
      cancelled = true;
      dispose?.();
    };
  }, [region, voyage, quest]);
  return <canvas ref={canvas} aria-hidden className={styles.scene} />;
}
