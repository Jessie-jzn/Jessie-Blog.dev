import { useEffect, useState } from "react";
import { useTranslation } from "next-i18next";
import { useRouter } from "next/router";

type Transition = { url: string; failed: boolean };

export default function RouteFeedback() {
  const { t } = useTranslation("common");
  const { events } = useRouter();
  const [transition, setTransition] = useState<Transition | null>(null);

  useEffect(() => {
    const start = (url: string, { shallow }: { shallow: boolean }) => {
      setTransition(shallow ? null : { url, failed: false });
    };
    const complete = (url: string) => {
      setTransition((active) => active?.url === url ? null : active);
    };
    const fail = (error: { cancelled?: boolean }, url: string) => {
      if (error.cancelled) {
        complete(url);
        return;
      }
      setTransition((active) =>
        active?.url === url ? { url, failed: true } : active
      );
    };

    events.on("routeChangeStart", start);
    events.on("routeChangeComplete", complete);
    events.on("routeChangeError", fail);
    return () => {
      events.off("routeChangeStart", start);
      events.off("routeChangeComplete", complete);
      events.off("routeChangeError", fail);
    };
  }, [events]);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[1001] flex justify-center px-4">
      <div role="status" aria-atomic="true">
        {transition && (
          <div className="editorial-surface flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl px-4 py-2.5 text-sm text-ink shadow-lg">
            <span>{t(transition.failed ? "navigationFeedback.failed" : "navigationFeedback.loading")}</span>
            {transition.failed && (
              <a href={transition.url} className="pointer-events-auto editorial-focus font-medium text-primaryStrong underline">
                {t("navigationFeedback.retry")}
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
