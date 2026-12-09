import { io } from "next/cache";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { getCatalog, getPageHref, getProductsForListing } from "@/lib/catalog";
import type { ListingSection } from "@/types";
import { homeUrl } from "@/config/site";

type SectionIndexProps = {
  section: ListingSection;
  title: string;
  intro: string;
};

// A page that lists every gift page in one section, like all recipients or all occasions.
export async function SectionIndex({ section, title, intro }: SectionIndexProps) {
  await io();
  const catalog = await getCatalog();
  const { sections } = catalog.content;
  const pages = catalog.pages.filter((page) => page.section === section && page.slug);
  const recipientCards = section === "gifts";

  return (
    <div className="container-page pb-20 pt-4 md:pb-28 md:pt-6">
      <Breadcrumbs
        crumbs={[
          { label: "Home", href: homeUrl },
          { label: sections[section].parent.label, href: sections[section].parent.href },
        ]}
      />

      <header className="mt-10 max-w-2xl md:mt-14">
        <p className="eyebrow text-clay">{pages.length} ways to shop</p>
        <h1 className="mt-3 font-display text-4xl leading-[1.1] md:text-5xl">{title}</h1>
        <p className="mt-5 text-lg leading-relaxed text-ink-soft">{intro}</p>
      </header>

      <ul
        className={`mt-10 grid gap-x-6 gap-y-10 md:mt-14 ${
          recipientCards ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4" : "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        }`}
      >
        {pages.map((page) => {
          const giftCount = getProductsForListing(page, catalog.products).length;
          return (
            <li key={page.slug}>
              <Link href={getPageHref(page, sections)} className="group block">
                {recipientCards ? (
                  <>
                    <div className="relative mx-auto aspect-square w-[90%] overflow-hidden rounded-full border-4 border-brand bg-sand">
                      <Image
                        src={page.feature.image.src}
                        alt={page.feature.image.alt}
                        fill
                        sizes="(min-width: 1024px) 20vw, (min-width: 640px) 26vw, 42vw"
                        quality={70}
                        className="object-cover transition-transform duration-700 ease-soft group-hover:scale-105"
                      />
                    </div>
                    <p className="relative mt-3 text-center font-display text-base leading-snug md:text-lg">
                      <span className="text-stone">For </span>
                      {page.label}
                      <ArrowRight
                        className="absolute right-0 top-1.5 size-4 -translate-x-1 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100"
                        aria-hidden
                      />
                    </p>
                  </>
                ) : (
                  <>
                    <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-sand">
                      <Image
                        src={page.feature.image.src}
                        alt={page.feature.image.alt}
                        fill
                        sizes="(min-width: 1280px) 22vw, (min-width: 1024px) 30vw, (min-width: 640px) 46vw, 92vw"
                        quality={70}
                        className="object-cover transition-transform duration-700 ease-soft group-hover:scale-105"
                      />
                    </div>
                    <h2 className="mt-4 text-xl font-semibold leading-snug underline-offset-4 group-hover:underline">
                      {page.title}
                    </h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-stone">{page.tagline}</p>
                    <p className="mt-2 text-xs font-semibold text-forest">{giftCount} gifts</p>
                  </>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
