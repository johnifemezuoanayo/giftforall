import { io } from "next/cache";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArticleCard } from "@/components/cards/article-card";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { getContentWithGuides } from "@/lib/catalog";
import { homeUrl } from "@/config/site";
import type { Article } from "@/types";

export const metadata: Metadata = {
  title: "Gift guides",
  description: "Short, honest gift guides with hand-picked ideas for every person, budget and occasion.",
};

function GuideStory({ article, imageSide }: { article: Article; imageSide: "left" | "right" }) {
  const imageOnRight = imageSide === "right";

  return (
    <Link
      href={article.href}
      className={`group grid items-start gap-3 ${
        imageOnRight ? "grid-cols-[minmax(0,1fr)_4.5rem]" : "grid-cols-[4.5rem_minmax(0,1fr)]"
      }`}
    >
      <div className={`relative aspect-square overflow-hidden bg-sand ${imageOnRight ? "order-2" : ""}`}>
        <Image
          src={article.image.src}
          alt={article.image.alt}
          fill
          sizes="72px"
          quality={70}
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className={`min-w-0 ${imageOnRight ? "order-1" : ""}`}>
        <p className="eyebrow text-clay">{article.label}</p>
        <h3 className="mt-1 font-display text-lg leading-tight group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4">
          {article.title}
        </h3>
        {imageOnRight && <p className="mt-2 line-clamp-3 text-sm leading-snug text-stone">{article.intro}</p>}
        <p className="mt-2 text-xs text-stone">{article.readTime}</p>
      </div>
    </Link>
  );
}

export default async function GuidesPage() {
  await io();
  const { articles } = await getContentWithGuides();
  const featuredArticle = articles[0];
  const secondaryArticles = articles.slice(1);
  const leftCount = Math.min(2, Math.ceil(secondaryArticles.length / 2));
  const leftArticles = secondaryArticles.slice(0, leftCount);
  const rightArticles = secondaryArticles.slice(leftCount, leftCount + 2);
  const remainingArticles = secondaryArticles.slice(leftCount + rightArticles.length);

  return (
    <div className="container-page pb-20 pt-4 md:pb-28 md:pt-6">
      <Breadcrumbs
        crumbs={[
          { label: "Home", href: homeUrl },
          { label: "Gift guides", href: "/guides" },
        ]}
      />

      <h1 className="sr-only">Gift guides</h1>

      {featuredArticle && (
        <div className="mt-10 grid items-start gap-x-6 gap-y-12 md:mt-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_minmax(0,1fr)] xl:gap-x-8">
          <div className="lg:col-start-2 lg:row-start-1">
            <ArticleCard article={featuredArticle} variant="feature" />
          </div>

          {leftArticles.length > 0 && (
            <section aria-labelledby="latest-guides-title" className="lg:col-start-1 lg:row-start-1">
              <h2 id="latest-guides-title" className="mb-5 font-display text-2xl leading-tight md:text-3xl">
                Latest gift guides
              </h2>
              <ul className="divide-y divide-stone/30">
                {leftArticles.map((article) => (
                  <li key={article.id} className="py-4 first:pt-0 last:pb-0">
                    <GuideStory article={article} imageSide="left" />
                  </li>
                ))}
              </ul>
            </section>
          )}

          {rightArticles.length > 0 && (
            <section aria-label="More gift guides" className="lg:col-start-3 lg:row-start-1">
              <ul className="divide-y divide-stone/50 border-t border-stone/50">
                {rightArticles.map((article) => (
                  <li key={article.id} className="py-5 first:pt-4 last:pb-0">
                    <GuideStory article={article} imageSide="right" />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}

      {remainingArticles.length > 0 && (
        <section aria-labelledby="more-guides-title" className="mt-16 md:mt-20">
          <h2
            id="more-guides-title"
            className="border-b border-stone/60 pb-2 font-display text-3xl leading-tight md:text-4xl"
          >
            We&apos;ve Got Your Gift List Covered
          </h2>
          <ul className="mx-auto mt-6 grid max-w-5xl gap-x-5 gap-y-10 sm:grid-cols-2 md:mt-8 md:gap-x-8 md:gap-y-12">
            {remainingArticles.map((article) => (
              <li key={article.id}>
                <ArticleCard article={article} variant="title-only" />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
