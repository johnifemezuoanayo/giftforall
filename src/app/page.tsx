import { io } from "next/cache";
import { Hero } from "@/components/sections/hero";
import { PromiseStrip } from "@/components/sections/promise-strip";
import { RecipientsSection } from "@/components/sections/recipients-section";
import { TrendingSection } from "@/components/sections/trending-section";
import { OccasionsSection } from "@/components/sections/occasions-section";
import { GuidesSection } from "@/components/sections/guides-section";
import { VideoSection } from "@/components/sections/video-section";
import { NewsletterSection } from "@/components/sections/newsletter-section";
import { getProducts } from "@/lib/api";
import { getContentWithGuides } from "@/lib/catalog";

export default async function HomePage() {
  await io();
  const [content, products] = await Promise.all([getContentWithGuides(), getProducts()]);
  const trendingProducts = products.filter((product) => product.trending);

  return (
    <>
      <Hero shortcuts={content.heroShortcuts} slides={content.heroSlides} />
      <PromiseStrip />
      <RecipientsSection recipients={content.recipients} />
      <GuidesSection articles={content.articles} />
      <TrendingSection products={trendingProducts} />
      <OccasionsSection occasions={content.occasions} />
      <VideoSection videos={content.discoveryVideos} />
      <NewsletterSection />
    </>
  );
}
