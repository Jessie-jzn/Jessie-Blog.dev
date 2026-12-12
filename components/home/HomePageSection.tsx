/** 提供首页各区块共用的语义容器、色调与无障碍标签。 */
import { useEffect, useRef, type ReactNode } from 'react';

type Tone = 'light' | 'dark' | 'accent' | 'muted';

const HomePageSection = ({
  id,
  children,
  className = '',
  tone = 'light',
  'aria-label': ariaLabel,
}: {
  id?: string;
  children: ReactNode;
  className?: string;
  tone?: Tone;
  'aria-label'?: string;
}) => {
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    // Older browsers lack CSS view timelines. Reveal each chapter on entry.
    if (CSS.supports('animation-timeline: view()') || !section.current) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || reduced.matches) return;
      const elements = entry.target.querySelectorAll('h2, article, ol li, [data-place]');
      elements.forEach((element, index) => {
        element.animate([
          { opacity: .25, translate: '0 36px' },
          { opacity: 1, translate: '0 0' },
        ], { duration: 580, delay: index * 65, easing: 'ease-out', fill: 'backwards' });
      });
    });
    observer.observe(section.current);
    return () => observer.disconnect();
  }, []);

  const surface =
    tone === 'dark'
      ? 'bg-ink text-surface'
      : tone === 'accent'
        ? 'bg-primarySoft'
        : tone === 'muted'
          ? 'bg-muted'
        : 'bg-canvas';

  return (
    <section
      ref={section}
      id={id}
      aria-label={ariaLabel}
      className={`scroll-mt-20 ${surface} ${className}`}
    >
      <div className='site-container py-12 sm:py-14 lg:py-16'>{children}</div>
    </section>
  );
};

export default HomePageSection;
