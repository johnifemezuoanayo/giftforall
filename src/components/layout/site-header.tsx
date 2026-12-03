"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence } from "framer-motion";
import { ChevronDown, Gift, Heart, Menu } from "lucide-react";
import { useSiteData } from "@/context/site-data-context";
import { useSaved } from "@/context/saved-context";
import { HeaderSearch } from "./header-search";
import { Logo } from "./logo";
import { MegaMenu } from "./mega-menu";
import { MobileMenu } from "./mobile-menu";

function CountBadge({ count }: { count: number }) {
  if (count === 0) return null;
  return (
    <span className="absolute -right-1.5 -top-1.5 grid h-[17px] min-w-[17px] place-items-center rounded-full bg-brand-dark px-1 text-[10px] font-bold leading-none text-ink">
      {count}
    </span>
  );
}

const utilityLinkClass =
  "flex h-10 items-center gap-2 rounded-[3px] px-2.5 text-sm font-medium text-paper transition-colors hover:bg-white/10 hover:text-brand sm:px-3";

export function SiteHeader() {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTop, setSearchTop] = useState(0);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const { saved, isReady, openSaved } = useSaved();
  const { mainMenus } = useSiteData();

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpenMenu(null);
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, []);

  function showMenu(label: string) {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpenMenu(label);
  }

  function hideMenuSoon() {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpenMenu(null), 150);
  }

  function openSearch() {
    setSearchTop(Math.max(0, headerRef.current?.getBoundingClientRect().bottom ?? 0));
    setSearchOpen(true);
  }

  const savedCount = isReady ? saved.length : 0;

  return (
    <>
      <header ref={headerRef} className="sticky top-0 z-40 border-b border-forest-dark bg-forest-dark" onMouseLeave={hideMenuSoon}>
        <div className="container-page grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-3 px-2 py-3 md:px-8 xl:px-12 2xl:flex 2xl:min-h-16 2xl:gap-4 2xl:py-0 2xl:px-0">
          <div className="order-1 flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="grid size-10 place-items-center rounded-[3px] text-paper transition-colors hover:bg-white/10 hover:text-brand"
              aria-label="Open menu"
            >
              <Menu className="size-5" aria-hidden />
            </button>
            <Logo variant="light" className="shrink-0" />
          </div>

          <nav
            aria-label="Main"
            className="order-3 col-span-2 row-start-3 hidden items-center justify-center bg-white lg:flex 2xl:order-2 2xl:col-auto 2xl:row-auto 2xl:flex-1 2xl:self-stretch"
          >
            <ul className="flex h-14 items-stretch justify-center gap-1 xl:gap-2 2xl:h-16">
              {mainMenus.map((menu) => {
                const isOpen = openMenu === menu.label;
                const menuId = `menu-${menu.href.replaceAll("/", "-")}`;
                return (
                  <li key={menu.label} className="relative flex" onMouseEnter={() => showMenu(menu.label)}>
                    <button
                      type="button"
                      onClick={() => (isOpen ? setOpenMenu(null) : showMenu(menu.label))}
                      aria-expanded={isOpen}
                      aria-controls={menuId}
                      className={`relative flex h-full items-center gap-1 border-b-2 px-2 text-sm font-medium tracking-wide transition-colors xl:px-3 ${
                        isOpen
                          ? "border-brand text-forest"
                          : "border-transparent text-ink hover:border-brand hover:text-forest"
                      }`}
                    >
                      {menu.label}
                      <ChevronDown
                        className={`size-3.5 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
                        aria-hidden
                      />
                    </button>
                    <AnimatePresence>
                      {isOpen && (
                        <MegaMenu
                          key={menu.label}
                          id={menuId}
                          menu={menu}
                          onNavigate={() => setOpenMenu(null)}
                        />
                      )}
                    </AnimatePresence>
                  </li>
                );
              })}
            </ul>
          </nav>

          <nav aria-label="Your items" className="order-4 col-start-2 row-start-1 flex items-center justify-end gap-1 sm:gap-2 2xl:col-auto 2xl:row-auto">
            <HeaderSearch
              open={searchOpen}
              onOpen={openSearch}
              onClose={() => setSearchOpen(false)}
              overlayTop={searchTop}
              className="grid size-10 place-items-center rounded-[3px] text-paper transition-colors hover:bg-white/10 hover:text-brand"
            />
            <button
              type="button"
              onClick={openSaved}
              className={utilityLinkClass}
              aria-label={`Saved items, ${savedCount} saved`}
            >
              <span className="relative">
                <Heart className="size-[22px]" strokeWidth={1.75} aria-hidden />
                <CountBadge count={savedCount} />
              </span>
              <span className="hidden sm:inline">saved</span>
            </button>
            <Link href="/gift-finder" className={utilityLinkClass}>
              <Gift className="size-[22px]" strokeWidth={1.75} aria-hidden />
              <span className="hidden sm:inline">gift finder</span>
              <span className="sr-only sm:hidden">Gift finder</span>
            </Link>
          </nav>
        </div>

      </header>

      <MobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)} onOpenSearch={openSearch} />
    </>
  );
}
