"use client";

/** 提供支持路由高亮和 common i18n 文案的移动端展开式导航。 */
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import Link from "./Link";
import SiteConfig from "@/site.config";
import { useTranslation } from "next-i18next";

const mobileMenuId = "mobile-navigation-menu";

const NavMobile = () => {
  const [navShow, setNavShow] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { t } = useTranslation("common");
  const router = useRouter();

  const openMenu = () => {
    dialogRef.current?.showModal();
    setNavShow(true);
  };

  const closeMenu = () => dialogRef.current?.close();

  useEffect(() => {
    if (!navShow) return;

    const desktop = window.matchMedia("(min-width: 1024px)");
    const onResize = () => {
      if (desktop.matches) closeMenu();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    desktop.addEventListener("change", onResize);
    router.events.on("routeChangeStart", closeMenu);
    onResize();

    return () => {
      document.body.style.overflow = previousOverflow;
      desktop.removeEventListener("change", onResize);
      router.events.off("routeChangeStart", closeMenu);
    };
  }, [navShow, router.events]);

  const isActiveLink = (href: string) => {
    if (href === "/") return router.pathname === "/";

    const basePath = href.replace(/^\/|\/$/g, "");
    const currentPath = router.asPath.split(/[?#]/)[0].replace(/^\/|\/$/g, "");
    return (
      currentPath === basePath ||
      currentPath.startsWith(`${basePath}/`) ||
      currentPath.startsWith(`${basePath}-`) ||
      currentPath.includes(`/${basePath}-`)
    );
  };

  return (
    <>
      <button
        type="button"
        aria-label={t("mobileMenu.open")}
        aria-expanded={navShow}
        aria-controls={mobileMenuId}
        onClick={openMenu}
        className="editorial-focus inline-flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface text-ink transition-colors hover:bg-primarySoft lg:hidden"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
          className="h-5 w-5"
        >
          <path
            fillRule="evenodd"
            d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 15a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z"
            clipRule="evenodd"
          />
        </svg>
      </button>
      <dialog
        ref={dialogRef}
        id={mobileMenuId}
        aria-label={t("mobileMenu.label")}
        onClose={() => setNavShow(false)}
        className="fixed inset-0 m-0 h-full max-h-none w-full max-w-none overflow-y-auto overscroll-contain bg-surface text-ink"
      >
        <div className="sticky top-0 z-10 bg-surface">
          <div className="site-container flex min-h-14 justify-end sm:min-h-16">
            <button
              className="editorial-focus inline-flex h-10 w-10 items-center justify-center self-center rounded-xl border border-line bg-surface text-ink transition-colors hover:bg-primarySoft"
              type="button"
              aria-label={t("mobileMenu.close")}
              onClick={closeMenu}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
                className="h-5 w-5"
              >
                <path
                  fillRule="evenodd"
                  d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
          </div>
        </div>
        <nav className="site-container mt-8 pb-8" aria-label={t("mobileMenu.label")}>
          {SiteConfig.navigationLinks?.map((link) => {
            const isActive = isActiveLink(link.href);

            return (
              <div key={link.title} className="border-b border-line">
                <Link
                  href={link.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`editorial-focus flex min-h-14 items-center rounded-md text-xl font-semibold tracking-tight transition-colors ${
                    isActive ? "text-primaryStrong" : "text-ink hover:text-primaryStrong"
                  }`}
                  onClick={closeMenu}
                >
                  <span className="relative">
                    {t(link.title)}
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 -bottom-1 h-0.5 rounded-full bg-primaryStrong"
                      />
                    )}
                  </span>
                </Link>
              </div>
            );
          })}
        </nav>
      </dialog>
    </>
  );
};

export default NavMobile;
