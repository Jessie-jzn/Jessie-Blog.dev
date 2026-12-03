/** 根据滚动阈值显示平滑返回页面顶部的浮动按钮。 */
import { useState, useEffect } from "react";

interface BackToTopProps {
  threshold?: number;
  className?: string;
  buttonText?: string;
}

const BackToTop = ({
  threshold = 200,
  className = "editorial-focus fixed bottom-8 right-8 inline-flex min-h-10 items-center justify-center rounded-full border border-line bg-primary px-4 text-sm font-medium text-ink transition-colors hover:bg-primaryStrong hover:text-surface",
  buttonText = "返回顶部",
}: BackToTopProps) => {
  const [showScrollToTop, setShowScrollToTop] = useState(false);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  };

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > threshold) {
        setShowScrollToTop(true);
      } else {
        setShowScrollToTop(false);
      }
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [threshold]);

  if (!showScrollToTop) return null;

  return (
    <button
      type="button"
      onClick={scrollToTop}
      className={`${className} motion-safe:hover:scale-105 motion-safe:active:scale-95`}
    >
      {buttonText}
    </button>
  );
};

export default BackToTop;
