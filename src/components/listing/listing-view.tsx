import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { homeUrl, siteUrl } from "@/config/site";
import {
  getArticle,
  getCatalog,
  getInterestsForListing,
  getPageHref,
  getProductsForListing,
} from "@/lib/catalog";
import type { ListingPage, ListingSection } from "@/types";
import { FeatureHeader } from "./feature-header";
import { ListingShop } from "./listing-shop";

const pillClass =
  "inline-flex h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-lg bg-gold/25 px-5 text-sm font-semibold text-forest transition-colors hover:bg-gold/50";

function capitalize(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function getListingMetadata(page: ListingPage): Metadata {
  const title = page.metaTitle ?? (page.section === "gifts" ? `Unique Gifts for ${page.label}` : capitalize(page.title));
  return {
    title,
    description: `${page.tagline} Browse unusual, thoughtful ${page.title} from retailers you already know.`,
    openGraph: { title, description: page.tagline, images: [{ url: `${page.feature.image.src}?w=1200&h=630&fit=crop&q=80` }] },
  };
}

export async function ListingView({ page }: { page: ListingPage & { section: ListingSection } }) {
  const catalog = await getCatalog();
  const { sections, articles } = catalog.content;
  const section = sections[page.section];
  const pageHref = getPageHref(page, sections);
  const products = getProductsForListing(page, catalog.products);
  const pageInterests = getInterestsForListing(page, products, catalog.categories);
  const guide = getArticle(articles, page.guideId);
  const relatedPages = page.related
    .map((slug) => catalog.pages.find((item) => item.section === page.section && item.slug === slug))
    .filter((item) => item !== undefined);
  const isSectionHome = page.slug === "";

  const crumbs = [{ label: "Home", href: homeUrl }, ...(isSectionHome ? [] : [section.parent]), { label: page.title, href: pageHref }];

  const breadcrumbData = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.label,
      item: /^https?:\/\//.test(crumb.href) ? crumb.href : crumb.href === "/" ? siteUrl : `${siteUrl}${crumb.href}`,
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbData).replace(/</g, "\\u003c") }}
      />

      <div className="container-page pt-4 md:pt-6">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1 text-xs text-stone">
            {crumbs.map((crumb, index) => {
              const isLast = index === crumbs.length - 1;
              return (
                <li key={crumb.href + index} className="flex items-center gap-1">
                  {index > 0 && <ChevronRight className="size-3.5" aria-hidden />}
                  {isLast ? (
                    <span aria-current="page" className="font-medium text-ink">
                      {crumb.label}
                    </span>
                  ) : (
                    <Link href={crumb.href} className="hover:text-forest hover:underline">
                      {crumb.label}
                    </Link>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>

        <FeatureHeader feature={page.feature} giftCount={products.length} />

        <ListingShop
          gridTitle={page.gridTitle ?? `all ${page.title}`}
          products={products}
          interests={pageInterests}
          guide={guide}
        >
          {relatedPages.length > 0 && (
            <section aria-labelledby="related-pills-title" className="pt-14 text-center md:pt-16">
              <h2 id="related-pills-title" className="text-xl font-semibold text-forest md:text-2xl">
                {section.pillsTitle}
              </h2>
              <ul className="no-scrollbar -mx-5 mt-5 flex gap-3 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:justify-center md:px-0">
                {relatedPages.map((related) => (
                  <li key={related.slug}>
                    <Link href={getPageHref(related, sections)} className={`${pillClass} md:min-w-40`}>
                      {related.label.toLowerCase()}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

        </ListingShop>
      </div>

      <section aria-labelledby="about-title" className="container-page mt-20 md:mt-28">
        <div className="grid gap-6 border-t border-line pt-10 md:grid-cols-12 md:gap-10 md:pt-14">
          <h2 id="about-title" className="font-display text-2xl leading-tight md:col-span-4 md:text-3xl">
            how we pick {page.title}
          </h2>
          <div className="space-y-4 leading-relaxed text-ink-soft md:col-span-8">
            <p>{page.about}</p>
            {relatedPages.length > 0 && (
              <p>
                {section.relatedLead}{" "}
                {relatedPages.map((related, index) => (
                  <span key={related.slug}>
                    <Link
                      href={getPageHref(related, sections)}
                      className="font-semibold text-forest underline decoration-gold decoration-2 underline-offset-4 hover:decoration-forest"
                    >
                      {related.title}
                    </Link>
                    {index < relatedPages.length - 2 ? ", " : index === relatedPages.length - 2 ? " or " : "."}
                  </span>
                ))}
              </p>
            )}
          </div>
        </div>
      </section>

    </>
  );
}
