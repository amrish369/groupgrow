import { describe, expect, it } from "vitest";
import { getCategorySeoContent, safeJsonLd } from "./category-seo";

describe("category SEO content", () => {
  it("uses curated category content while honoring database descriptions", () => {
    const entertainment = getCategorySeoContent("entertainment", "Movies & TV");
    const education = getCategorySeoContent("education-study", "Education & Study");
    expect(entertainment.intro).not.toBe(education.intro);
    expect(entertainment.faqs.length).toBeGreaterThan(0);
    expect(getCategorySeoContent("education-study", "Education", "A database description.").intro)
      .toBe("A database description.");
  });

  it("provides safe, unique fallback content for unknown database slugs", () => {
    const result = getCategorySeoContent("regional-clubs", "Regional Clubs");
    expect(result.intro).toContain("Regional Clubs");
    expect(result.faqs).toHaveLength(3);
  });

  it("provides distinct content and FAQs for the requested category slugs", () => {
    const slugs = [
      "entertainment", "education-study", "technology-ai", "gaming-esports",
      "business-startups", "jobs-careers", "sports-fitness", "music-audio",
      "anime-manga", "movies-tv", "news-media", "memes-comedy",
      "health-fitness", "travel-tourism", "food-cooking", "photography-design",
      "science-research", "social-community", "shopping-deals", "language-learning",
    ];
    const intros = slugs.map((slug) => getCategorySeoContent(slug, slug).intro);
    expect(new Set(intros).size).toBe(slugs.length);
    expect(slugs.every((slug) => getCategorySeoContent(slug, slug).faqs.length === 3)).toBe(true);
  });

  it("escapes script-sensitive characters in JSON-LD", () => {
    expect(safeJsonLd({ name: "</script><img src=x>&" }))
      .toBe('{"name":"\\u003c/script\\u003e\\u003cimg src=x\\u003e\\u0026"}');
  });
});
