"use client";

import Image from "next/image";
import Link from "next/link";
import { useSiteData } from "@/context/site-data-context";
import { homeUrl } from "@/config/site";

export function Logo({
  className = "",
  variant = "dark",
  size = "default",
}: {
  className?: string;
  variant?: "dark" | "light";
  size?: "default" | "large";
}) {
  const { site } = useSiteData();
  const isLarge = size === "large";
  const isLight = variant === "light";

  return (
    <Link
      href={homeUrl}
      aria-label={`${site.name} home`}
      className={`inline-flex items-center ${className}`}
    >
      <Image
        src={isLight ? "/images/giftforall-logo-light.png" : "/images/giftforall-logo-dark.png"}
        alt=""
        width={isLight ? 1468 : 2292}
        height={isLight ? 456 : 681}
        sizes={isLarge ? "240px" : "(min-width: 640px) 180px, 140px"}
        className={`h-auto shrink-0 ${isLarge ? "w-[240px]" : "w-[140px] sm:w-[180px]"}`}
      />
    </Link>
  );
}
