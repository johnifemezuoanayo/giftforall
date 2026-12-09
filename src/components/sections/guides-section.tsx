import { ArticleCard } from "@/components/cards/article-card";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import type { Article } from "@/types";

export function GuidesSection({ articles }: { articles: Article[] }) {
  const feature = articles.find((article) => article.featured) ?? articles[0];
  if (!feature) return null;
  const displayStories = [feature, ...articles.filter((article) => article.id !== feature.id).slice(0, 5)];

  return (
    <section aria-labelledby="guides-title" className="py-20 md:py-28">
      <div className="container-page">
        <Reveal>
          <SectionHeading
            id="guides-title"
            eyebrow="Gift guides & stories"
            title="Good gifts start with good ideas."
            link={{ label: "Read all guides", href: "/guides" }}
          />
        </Reveal>

        <ul className="grid gap-x-6 gap-y-8 md:grid-cols-3 md:gap-x-6 lg:gap-x-10">
          {displayStories.map((article, index) => (
            <li
              key={article.id}
              className={`border border-ink bg-white p-4 ${index === 0 ? "md:col-span-2 md:row-span-2" : ""}`}
            >
              <Reveal delay={index * 0.06}>
                <ArticleCard article={article} variant={index === 0 ? "feature" : "title-only"} />
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
