import type { Metadata } from "next";
import { io } from "next/cache";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArticleCard } from "@/components/cards/article-card";
import { ProductCard } from "@/components/product/product-card";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { homeUrl, siteUrl } from "@/config/site";
import { getProducts } from "@/lib/api";
import { getContentWithGuides, getGuide, getProductsForGuide } from "@/lib/catalog";

export async function generateMetadata({ params }: PageProps<"/guides/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const guide = await getGuide(slug);
  if (!guide) return {};
  return {
    title: guide.title,
    description: guide.intro,
    openGraph: {
      type: "article",
      title: guide.title,
      description: guide.intro,
      images: [{ url: `${guide.image.src}?w=1200&h=630&fit=crop&q=80`, alt: guide.image.alt }],
    },
  };
}

export default async function GuidePage({ params }: PageProps<"/guides/[slug]">) {
  await io();
  const { slug } = await params;
  const guide = await getGuide(slug);
  if (!guide) notFound();

  const [{ articles, site }, allProducts] = await Promise.all([getContentWithGuides(), getProducts()]);
  const products = getProductsForGuide(guide, allProducts);
  const otherGuides = articles.filter((article) => article.id !== guide.id).slice(0, 3);

  const articleData = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.title,
    description: guide.intro,
    image: [guide.image.src],
    url: `${siteUrl}${guide.href}`,
    publisher: { "@type": "Organization", name: site.name },
  };

  return (
    <div className="container-page pb-16 pt-4 md:pb-20 md:pt-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleData).replace(/</g, "\\u003c") }}
      />
      <Breadcrumbs
        crumbs={[
          { label: "Home", href: homeUrl },
          { label: "Gift guides", href: "/guides" },
          { label: guide.title, href: guide.href },
        ]}
      />

      <article>
        <header className="mx-auto mt-8 max-w-3xl text-center md:mt-10">
          <p className="eyebrow text-clay">
            {guide.label} · {guide.readTime}
          </p>
          <h1 className="mt-4 font-display text-4xl leading-[1.1] md:text-[3.25rem]">{guide.title}</h1>
          <p className="mt-5 text-lg leading-relaxed text-ink-soft">{guide.intro}</p>
        </header>

        <div className="relative mx-auto mt-8 aspect-[16/9] max-w-5xl overflow-hidden rounded-sm bg-sand">
          <Image
            src={guide.image.src}
            alt={guide.image.alt}
            fill
            priority
            sizes="(min-width: 1024px) 1024px, 100vw"
            quality={80}
            className="object-cover"
          />
        </div>

        {guide.body && guide.body.length > 0 && (
          <div className="font-editorial mx-auto mt-8 max-w-2xl space-y-4 text-[1.08rem] leading-[1.45] text-ink-soft md:mt-10">
            {guide.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        )}

        <section aria-labelledby="picks-title" className="mt-12 md:mt-16">
          <h2 id="picks-title" className="text-center font-display text-3xl capitalize text-forest md:text-4xl">
            our picks
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-center text-sm leading-relaxed text-ink-soft">
            A considered shortlist of things we think are worth bringing home.
          </p>
          <p className="mt-2 text-center text-xs text-stone">
            We may earn a commission when you buy through links on this page.
          </p>
          <ul className="mx-auto mt-9 max-w-2xl divide-y divide-line border-y border-line">
            {products.map((product) => (
              <li key={product.id} className="py-6 first:pt-6 last:pb-6 md:py-8">
                <ProductCard
                  product={product}
                  showDetails
                  layout="editorial"
                  sizes="(min-width: 768px) 40vw, 92vw"
                />
              </li>
            ))}
          </ul>
        </section>
      </article>

      {otherGuides.length > 0 && (
        <section aria-labelledby="more-guides-title" className="mt-16 border-t border-line pt-8 md:mt-20 md:pt-10">
          <h2 id="more-guides-title" className="capitalize text-center text-xl font-semibold text-forest md:text-2xl">
            more gift guides
          </h2>
          <ul className="mt-8 grid gap-x-8 gap-y-12 md:grid-cols-3">
            {otherGuides.map((article) => (
              <li key={article.id}>
                <ArticleCard article={article} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
