import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Photo, Recipient } from "@/types";

const localRecipientImages: Partial<Record<string, Photo>> = {
  dad: { src: "/images/dad.png", alt: "A father holding his young child" },
  mom: { src: "/images/mum.png", alt: "A mother holding her newborn baby" },
  boyfriend: { src: "/images/boyfriend.png", alt: "A young man smiling beside his girlfriend" },
  girlfriend: { src: "/images/girldfriend.png", alt: "A woman smiling beside her partner" },
  husband: { src: "/images/husband.png", alt: "A man smiling outdoors" },
  wife: { src: "/images/Wife.png", alt: "A woman being kissed on the forehead by her partner" },
};

export function RecipientCard({ recipient }: { recipient: Recipient }) {
  const image = localRecipientImages[recipient.id] ?? recipient.image;

  return (
    <Link href={recipient.href} className="group block">
      <div className="relative aspect-square">
        <div
          aria-hidden="true"
          className="absolute left-32 top-28 aspect-square w-[80%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand"
        />
        <div className="absolute left-1/2 top-1/2 border-4 border-brand aspect-square w-[90%] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full bg-sand">
          <Image
            src={image.src}
            alt={image.alt}
            fill
            sizes="(min-width: 1024px) 20vw, (min-width: 768px) 21vw, 36vw"
            quality={70}
            className="object-cover  transition-transform duration-700 ease-soft group-hover:scale-105"
          />
        </div>
      </div>
      <p className="relative mt-3 text-center">
        <span className="block font-display text-base leading-snug md:text-lg">
          <span className="text-stone">For </span>
          {recipient.label}
        </span>
        <ArrowRight
          className="absolute right-0 top-1.5 size-4 -translate-x-1 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100"
          aria-hidden
        />
      </p>
    </Link>
  );
}
