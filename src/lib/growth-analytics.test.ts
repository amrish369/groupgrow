import { describe, expect, it } from "vitest";
import { classifyGrowthAttribution, isUuid } from "./growth-analytics";

describe("growth attribution", () => {
  it("classifies search, referrals, internal navigation, and direct visits", () => {
    expect(classifyGrowthAttribution("https://www.google.com/search?q=groups", "groupgrow.in", false).source).toBe("organic");
    expect(classifyGrowthAttribution("https://www.google.co.in/search?q=groups", "groupgrow.in", false).source).toBe("organic");
    expect(classifyGrowthAttribution("https://groupgrow.in/explore", "groupgrow.in", true).source).toBe("referral");
    expect(classifyGrowthAttribution("https://groupgrow.in/explore", "groupgrow.in", false).source).toBe("internal");
    expect(classifyGrowthAttribution("", "groupgrow.in", false).source).toBe("direct");
  });

  it("validates optional community identifiers", () => {
    expect(isUuid("f99e0c56-00eb-4a53-a4cb-e5161b2fe921")).toBe(true);
    expect(isUuid("not-a-uuid")).toBe(false);
    expect(isUuid(undefined)).toBe(false);
  });
});
