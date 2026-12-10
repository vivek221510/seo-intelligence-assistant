import { analyzeMetadata } from "../metrics/metadata.js";

import { analyzeBrokenLinks } from "../metrics/brokenLinks.js";

import { analyzeHeadings } from "../metrics/headings.js";

import { analyzeImageAlt } from "../metrics/imageAlt.js";

import { analyzeStructuredData } from "../metrics/structuredData.js";

import { calculateScore } from "./scoring.service.js";

const analyzeWebsite = (crawlResult) => {
  const pages = crawlResult.pages;

  const metrics = {
    metadata: analyzeMetadata(pages),

    brokenLinks: analyzeBrokenLinks(crawlResult),

    headings: analyzeHeadings(pages),

    imageAlt: analyzeImageAlt(pages),

    structuredData: analyzeStructuredData(pages),
  };

  const scoring = calculateScore(metrics);

  const warnings = [...crawlResult.warnings];

  if (scoring.excludedWeight > 0) {
    warnings.push(
      "Some metrics were excluded from scoring due to unavailable or non-applicable data",
    );
  }

  if (crawlResult.summary.unverifiedLinks > 0) {
    warnings.push("Broken link score is based only on verified links");
  }

  const hasLimitedCoverage =
    crawlResult.summary.crawlCoverage < 80 ||
    crawlResult.summary.unverifiedLinks > 0 ||
    crawlResult.warnings.length > 0 ||
    scoring.excludedWeight > 0;

  return {
    website: crawlResult.website,

    auditedAt: crawlResult.auditedAt,

    summary: crawlResult.summary,

    seoScore: scoring.overallScore,

    grade: scoring.grade,

    auditConfidence: hasLimitedCoverage ? "LIMITED" : "STANDARD",

    scoring,

    metrics,

    warnings: [...new Set(warnings)],
  };
};

export { analyzeWebsite };
