"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronRight, Search, X } from "lucide-react";
import { publicApiUrl } from "@/config/site";
import { useModal } from "@/hooks/use-modal";
import { formatPrice } from "@/lib/format";
import { getProductHref } from "@/lib/links";
import { getRetailerName } from "@/lib/retailers";
import type { Product } from "@/types";

function searchPageLink(text: string) {
  return `/search?q=${encodeURIComponent(text.trim())}`;
}

type HeaderSearchProps = {
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  overlayTop: number;
  className?: string;
};

export function HeaderSearch({ open, onOpen, onClose, overlayTop, className = "" }: HeaderSearchProps) {
  const [query, setQuery] = useState("");
  const [matches, setMatches] = useState<Product[]>([]);
  const [searching, setSearching] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useModal(open, onClose);
  const router = useRouter();
  const text = query.trim().toLowerCase();

  // Wait until the person stops typing before asking the backend.
  useEffect(() => {
    if (!text) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const response = await fetch(`${publicApiUrl}/api/products?search=${encodeURIComponent(text)}&limit=5`);
        const data = await response.json();
        if (!cancelled) setMatches(response.ok ? data.products : []);
      } catch {
        if (!cancelled) setMatches([]);
      } finally {
        if (!cancelled) setSearching(false);
      }
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [text]);

  return (
    <>
      <button type="button" onClick={onOpen} className={className} aria-label="Open search">
        <Search className="size-[22px]" strokeWidth={1.75} aria-hidden />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Search gifts"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) onClose();
            }}
            className="fixed inset-x-0 bottom-0 z-50 overflow-y-auto bg-black"
            style={{ top: overlayTop }}
          >
            <button
              type="button"
              onClick={onClose}
              className="absolute right-5 top-4 grid size-10 place-items-center text-white transition-colors hover:text-brand sm:right-8"
              aria-label="Close search"
            >
              <X className="size-6" strokeWidth={1.5} aria-hidden />
            </button>

            <div className="mx-auto w-[calc(100%-2rem)] max-w-[65rem] pt-32">
              <form
                role="search"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (!query.trim()) {
                    inputRef.current?.focus();
                    return;
                  }
                  onClose();
                  router.push(searchPageLink(query));
                }}
                className="flex h-16 items-center gap-3 bg-white px-4 sm:px-5"
              >
                <Search className="size-5 shrink-0 text-[#4b5563]" strokeWidth={1.75} aria-hidden />
                <label htmlFor="site-search" className="sr-only">
                  Search for gifts
                </label>
                <input
                  ref={inputRef}
                  id="site-search"
                  data-autofocus
                  type="search"
                  autoComplete="off"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="What are you looking for?"
                  className="min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-[#65717d] [&::-webkit-search-cancel-button]:hidden"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="grid size-8 shrink-0 place-items-center text-stone hover:text-ink"
                    aria-label="Clear search"
                  >
                    <X className="size-4" aria-hidden />
                  </button>
                )}
              </form>

              {text && (
                <div className="mt-4 text-white" aria-live="polite">
                  {searching && matches.length === 0 ? (
                    <p className="text-sm text-white/70">Searching…</p>
                  ) : matches.length === 0 ? (
                    <p className="text-sm text-white/70">
                      No finds match &ldquo;{query}&rdquo; yet. Try another word.
                    </p>
                  ) : (
                    <ul className="divide-y divide-white/15 border-t border-white/15">
                      {matches.map((product) => (
                        <li key={product.id}>
                          <Link
                            href={getProductHref(product)}
                            onClick={onClose}
                            className="group flex items-center gap-3 py-3 transition-colors hover:bg-white/10"
                          >
                            <span className="relative size-12 shrink-0 overflow-hidden rounded bg-sand">
                              <Image src={product.image.src} alt="" fill sizes="48px" quality={70} className="object-cover" />
                            </span>
                            <span className="min-w-0">
                              <span className="block truncate text-sm font-semibold">{product.name}</span>
                              <span className="block text-xs text-white/70">
                                {formatPrice(product.price)} · {getRetailerName(product.retailer)}
                              </span>
                            </span>
                            <ChevronRight className="ml-auto size-4 shrink-0 text-white/60 group-hover:text-brand" aria-hidden />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                  <Link
                    href={searchPageLink(query)}
                    onClick={onClose}
                    className="group mt-3 flex items-center justify-between gap-3 border-t border-white/15 pt-3 text-sm font-semibold text-white"
                  >
                    See all results for &ldquo;{query.trim()}&rdquo;
                    <ArrowRight className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden />
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
