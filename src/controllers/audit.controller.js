import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

import { crawlWebsite } from "../services/crawler.service.js";

import { analyzeWebsite } from "../services/analyzer.service.js";

import { generateRecommendations } from "../services/ai.service.js";

let activeAudits = 0;

const MAX_CONCURRENT_AUDITS = 1;

const auditWebsite = asyncHandler(async (req, res) => {
  const { url, includeAI = true } = req.body || {};

  if (typeof url !== "string" || !url.trim()) {
    throw new ApiError(400, "A valid website URL is required");
  }

  if (url.length > 2048) {
    throw new ApiError(400, "Website URL is too long");
  }

  if (typeof includeAI !== "boolean") {
    throw new ApiError(400, "includeAI must be a boolean");
  }

  if (activeAudits >= MAX_CONCURRENT_AUDITS) {
    throw new ApiError(
      429,
      "Another audit is running. Please try again shortly.",
    );
  }

  activeAudits++;

  try {
    const startTime = Date.now();

    const crawlResult = await crawlWebsite(url);

    const report = analyzeWebsite(crawlResult);

    let ai;

    if (includeAI) {
      ai = await generateRecommendations(report);
    } else {
      ai = {
        status: "SKIPPED",
        message: "AI recommendations were disabled",
        executiveSummary: null,
        recommendations: [],
      };
    }

    const result = {
      ...report,

      ai,

      executionTimeMs: Date.now() - startTime,
    };

    return res
      .status(200)
      .json(
        new ApiResponse(200, result, "Website audit completed successfully"),
      );
  } finally {
    activeAudits--;
  }
});

export { auditWebsite };
