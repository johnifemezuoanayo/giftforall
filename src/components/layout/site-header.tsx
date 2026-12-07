"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence } from "framer-motion";
import { ChevronDown, Gift, Heart, Menu, Search } from "lucide-react";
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
  "flex h-10 items-center gap-2 rounded-[3px] px-2.5 text-sm font-medium text-forest transition-colors hover:bg-brand-light sm:px-3";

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
      <header ref={headerRef} className="sticky top-0 z-40 border-b border-line bg-white" onMouseLeave={hideMenuSoon}>
        <div className="container-page grid grid-cols-[1fr_auto] items-center gap-x-3 px-2 py-2.5 md:px-8 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:gap-5 lg:px-8 lg:py-3 xl:px-12 2xl:px-0">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="grid size-10 shrink-0 place-items-center rounded-[3px] text-forest transition-colors hover:bg-brand-light lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="size-5" aria-hidden />
            </button>
            <Logo className="shrink-0 lg:hidden" />
            <form
              role="search"
              action="/search"
              method="get"
              className="hidden h-9 w-64 items-center border border-stone/60 bg-white pl-3 pr-2 transition-colors focus-within:border-forest lg:flex xl:w-72"
            >
              <label htmlFor="header-search" className="sr-only">
                Search for gifts
              </label>
              <input
                id="header-search"
                name="q"
                type="search"
                required
                placeholder="Search..."
                className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-stone [&::-webkit-search-cancel-button]:hidden"
              />
              <button type="submit" className="grid size-7 shrink-0 place-items-center text-ink transition-colors hover:text-forest" aria-label="Search">
                <Search className="size-4" aria-hidden />
              </button>
            </form>
          </div>

          <div className="hidden justify-self-center lg:block">
            <Logo size="large" />
          </div>

          <nav aria-label="Your items" className="col-start-2 row-start-1 flex items-center justify-end gap-1 sm:gap-2 lg:col-start-3">
            <HeaderSearch
              open={searchOpen}
              onOpen={openSearch}
              onClose={() => setSearchOpen(false)}
              overlayTop={searchTop}
              className="grid size-10 place-items-center rounded-[3px] text-forest transition-colors hover:bg-brand-light lg:hidden"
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
              <span className="hidden sm:inline">Saved</span>
            </button>
            <Link href="/gift-finder" className="flex h-10 items-center gap-2 rounded-[3px] bg-brand px-3 text-sm font-semibold text-ink transition-colors hover:bg-brand-dark sm:px-4">
              <Gift className="size-[22px]" strokeWidth={1.75} aria-hidden />
              <span className="hidden sm:inline">Gift finder</span>
              <span className="sr-only sm:hidden">Gift finder</span>
            </Link>
          </nav>
        </div>

        <nav aria-label="Main" className="hidden border-t border-line lg:block">
          <ul className="container-page flex min-h-12 items-stretch justify-center gap-1 px-2 md:px-8 xl:gap-4 xl:px-12">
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
                    className={`relative flex h-full items-center gap-1 border-b-2 px-2 text-sm font-semibold tracking-wide transition-colors xl:px-3 ${
                      isOpen
                        ? "border-brand text-forest"
                        : "border-transparent text-ink hover:border-brand hover:text-forest"
                    }`}
                  >
                    {menu.label}
                    <ChevronDown
                      className={`size-3 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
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
      </header>

      <MobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)} onOpenSearch={openSearch} />
    </>
  );
}
