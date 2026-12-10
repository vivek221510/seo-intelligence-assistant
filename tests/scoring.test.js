import { describe, test, expect } from "@jest/globals";

import { calculateScore } from "../src/services/scoring.service.js";

describe("Weighted SEO Scoring", () => {
  test("All perfect metrics should produce 100", () => {
    const metrics = {
      metadata: { score: 100 },
      brokenLinks: { score: 100 },
      headings: { score: 100 },
      imageAlt: { score: 100 },
      structuredData: { score: 100 },
    };

    const result = calculateScore(metrics);

    expect(result.overallScore).toBe(100);
    expect(result.grade).toBe("Excellent");
  });

  test("All failed metrics should produce zero", () => {
    const metrics = {
      metadata: { score: 0 },
      brokenLinks: { score: 0 },
      headings: { score: 0 },
      imageAlt: { score: 0 },
      structuredData: { score: 0 },
    };

    const result = calculateScore(metrics);

    expect(result.overallScore).toBe(0);
    expect(result.grade).toBe("Poor");
  });

  test("Weighted score should be calculated correctly", () => {
    const metrics = {
      metadata: { score: 80 },
      brokenLinks: { score: 100 },
      headings: { score: 60 },
      imageAlt: { score: 50 },
      structuredData: { score: 0 },
    };

    const result = calculateScore(metrics);

    expect(result.overallScore).toBe(64);
  });

  test("Non-applicable metrics should be excluded", () => {
    const metrics = {
      metadata: { score: 100 },
      brokenLinks: { score: 100 },
      headings: { score: 100 },
      imageAlt: { score: null },
      structuredData: { score: 100 },
    };

    const result = calculateScore(metrics);

    expect(result.overallScore).toBe(100);
    expect(result.applicableWeight).toBe(90);
    expect(result.excludedWeight).toBe(10);
  });

  test("No applicable metrics should return insufficient data", () => {
    const metrics = {
      metadata: { score: null },
      brokenLinks: { score: null },
      headings: { score: null },
      imageAlt: { score: null },
      structuredData: { score: null },
    };

    const result = calculateScore(metrics);

    expect(result.overallScore).toBeNull();
    expect(result.grade).toBe("Insufficient Data");
  });
});
