"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useReducedMotion } from "framer-motion";
import { Bookmark, Images, Link2, LoaderCircle, Pause, Play } from "lucide-react";
import { useSaved } from "@/context/saved-context";
import { getProductHref } from "@/lib/links";
import { formatPrice } from "@/lib/format";
import { getRetailerName } from "@/lib/retailers";
import type { Product } from "@/types";

type ProductCardProps = {
  product: Product;
  sizes?: string;
};

export function ProductCard({
  product,
  sizes = "(min-width: 1280px) 300px, (min-width: 768px) 34vw, 72vw",
}: ProductCardProps) {
  const { isSaved, toggleSaved, isReady } = useSaved();
  const reduceMotion = useReducedMotion();
  const [showExtra, setShowExtra] = useState(false);
  const [videoLoading, setVideoLoading] = useState(false);
  // Keep the main photo showing until the second photo has finished loading.
  const [altReady, setAltReady] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const retailerName = getRetailerName(product.retailer);
  const saved = isReady && isSaved(product.id);
  const clickCount = product.clicks ?? 0;
  const hasExtra = Boolean(product.video || product.altImage);

  function switchMedia(show: boolean, fromHover: boolean) {
    // Videos never start on their own for people who prefer less motion. They can still press play.
    if (show && fromHover && product.video && reduceMotion) return;
    setShowExtra(show);
    const video = videoRef.current;
    if (!video) return;
    if (show) {
      setVideoLoading(true);
      video.play().catch(() => {
        setShowExtra(false);
        setVideoLoading(false);
      });
    } else {
      video.pause();
      video.currentTime = 0;
      setVideoLoading(false);
    }
  }

  const mediaButtonLabel = product.video
    ? showExtra
      ? `Stop video of ${product.name}`
      : `Play video of ${product.name}`
    : showExtra
      ? `Show main photo of ${product.name}`
      : `Show another photo of ${product.name}`;

  return (
    <article className="group @container flex h-full flex-col overflow-hidden border border-ink bg-white @lg:grid @lg:grid-cols-2 @lg:items-stretch">
      <div
        className="relative aspect-[4/3] overflow-hidden bg-white @lg:aspect-auto @lg:min-h-80"
        onMouseEnter={() => hasExtra && switchMedia(true, true)}
        onMouseLeave={() => hasExtra && switchMedia(false, true)}
      >
        <Link href={getProductHref(product)} tabIndex={-1} aria-hidden className="absolute inset-0 block">
          <Image
            src={product.image.src}
            alt={product.image.alt}
            fill
            sizes={sizes}
            quality={70}
            className={`object-contain p-8 transition-transform duration-700 ease-soft ${hasExtra ? "" : "group-hover:scale-[1.06]"}`}
          />
          {product.altImage && (
            <Image
              src={product.altImage.src}
              alt=""
              fill
              sizes={sizes}
              quality={70}
              onLoad={() => setAltReady(true)}
              className={`object-contain p-8 transition-opacity duration-500 ease-soft ${showExtra && altReady ? "opacity-100" : "opacity-0"}`}
            />
          )}
          {product.video && (
            <video
              ref={videoRef}
              src={product.video.src}
              muted
              loop
              playsInline
              preload="none"
              poster={`${product.image.src}?w=640&q=70&auto=format`}
              onPlaying={() => setVideoLoading(false)}
              className={`absolute inset-0 size-full object-contain p-8 transition-opacity duration-500 ${showExtra ? "opacity-100" : "opacity-0"}`}
            />
          )}
        </Link>

        {product.badge && (
          <span className="absolute left-2.5 top-2.5 border border-line bg-paper px-2 py-1 text-[10px] font-semibold uppercase tracking-wider @[14rem]:left-3 @[14rem]:top-3 @[14rem]:px-2.5 @[14rem]:text-[11px]">
            {product.badge}
          </span>
        )}

        {hasExtra && (
          <button
            type="button"
            onClick={() => switchMedia(!showExtra, false)}
            aria-pressed={showExtra}
            aria-label={mediaButtonLabel}
            className="absolute bottom-2.5 right-2.5 flex h-8 items-center gap-1.5 rounded-full bg-ink/70 px-3 text-xs font-semibold text-white backdrop-blur-sm transition-colors hover:bg-ink @[14rem]:bottom-3 @[14rem]:right-3"
          >
            {product.video ? (
              videoLoading ? (
                <LoaderCircle className="size-3.5 animate-spin" aria-hidden />
              ) : showExtra ? (
                <Pause className="size-3.5" aria-hidden />
              ) : (
                <Play className="size-3.5 fill-current" aria-hidden />
              )
            ) : (
              <Images className="size-3.5" aria-hidden />
            )}
            {product.video ? "video" : "+1 photo"}
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4 @[14rem]:p-5 @lg:p-6">
        <div className="flex items-start justify-between gap-3">
          <h3
            className="font-product text-lg font-semibold leading-snug @[22rem]:text-xl"
          >
            <Link href={getProductHref(product)} className="underline underline-offset-2">
              {product.name}
            </Link>
          </h3>

          <div className="flex shrink-0 gap-2">
            <button
              type="button"
              onClick={() => toggleSaved(product)}
              aria-pressed={saved}
              aria-label={`${saved ? `Remove ${product.name} from saved items` : `Save ${product.name} for later`}. ${clickCount.toLocaleString()} clicks`}
              className={`grid size-10 place-items-center rounded-full transition-colors ${
                saved ? "bg-clay/10 text-clay-dark" : "bg-cream text-ink hover:bg-sand"
              }`}
            >
              <Bookmark className={`size-5 ${saved ? "fill-current" : ""}`} aria-hidden />
            </button>
            <a
              href={product.affiliateUrl}
              target="_blank"
              rel="sponsored noopener noreferrer"
              aria-label={`Visit ${retailerName} to buy ${product.name} (opens in a new tab)`}
              className="grid size-10 place-items-center rounded-full bg-cream text-ink transition-colors hover:bg-sand"
            >
              <Link2 className="size-5" aria-hidden />
            </a>
          </div>
        </div>

        <p className="mt-2 line-clamp-6 text-sm leading-snug text-ink-soft">
          {product.description}
        </p>

        <div className="mt-auto">
          <div className="mt-4 flex flex-col gap-2">
            <a
              href={product.affiliateUrl}
              target="_blank"
              rel="sponsored noopener noreferrer"
              className="flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-md bg-ink py-3 text-center text-sm font-semibold text-paper transition-colors duration-300 hover:bg-forest active:scale-[0.98]"
              aria-label={`Shop ${product.name} at ${retailerName} for ${formatPrice(product.price)} (opens in a new tab)`}
            >
              {formatPrice(product.price)} from {retailerName}
            </a>
          </div>
          {product.isSampleData && <p className="mt-2 text-center text-xs text-stone">Sample price</p>}
          <p className="mt-2 text-xs leading-relaxed text-stone">
            We may earn a commission if you buy through this link.
          </p>
        </div>
      </div>
    </article>
  );
}
