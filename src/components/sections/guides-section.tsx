import { ArticleCard } from "@/components/cards/article-card";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import type { Article } from "@/types";

export function GuidesSection({ articles }: { articles: Article[] }) {
  const [feature, second, third] = articles.slice(0, 3);
  if (!feature || !second) return null;
  const displayStories = third ? [second, feature, third] : [feature, second];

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

        <ul
          className={`grid gap-8 ${
            third ? "md:grid-cols-[1fr_1.15fr_1fr] md:gap-6 lg:gap-10" : "sm:grid-cols-2"
          }`}
        >
          {displayStories.map((article, index) => (
            <li
              key={article.id}
              className={
                third
                  ? index === 0
                    ? "md:pr-6"
                    : index === 1
                      ? "border-t border-dotted border-stone/50 pt-8 md:border-l md:border-t-0 md:px-6 md:pt-0"
                      : "border-t border-dotted border-stone/50 pt-8 md:border-l md:border-t-0 md:pl-6 md:pt-0"
                  : index === 1
                    ? "border-t border-dotted border-stone/50 pt-8 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0"
                    : ""
              }
            >
              <Reveal delay={index * 0.06}>
                <ArticleCard article={article} variant={third && index === 1 ? "title-only" : "title-only-short"} />
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
