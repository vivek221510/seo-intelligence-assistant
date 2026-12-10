import { describe, test, expect, jest } from "@jest/globals";

import request from "supertest";

const mockCrawlResult = {
  website: "https://example.com/",
  auditedAt: "2026-12-10T10:00:00.000Z",

  summary: {
    pagesDiscovered: 1,
    pagesAudited: 1,
    internalLinksDiscovered: 0,
    internalLinksChecked: 0,
    brokenLinks: 0,
    unverifiedLinks: 0,
    redirectedLinks: 0,
    totalRequests: 2,
    crawlCoverage: 100,
    durationMs: 100,
  },

  pages: [
    {
      url: "https://example.com/",
      depth: 0,
      status: 200,

      html: `
                <html>
                    <head>
                        <title>${"A".repeat(40)}</title>

                        <meta name="description"
                              content="${"B".repeat(100)}">
                    </head>

                    <body>
                        <h1>Product Overview</h1>
                    </body>
                </html>
            `,

      internalLinks: [],
    },
  ],

  brokenLinks: [],
  unverifiedLinks: [],
  redirectedLinks: [],
  warnings: [],
};

const crawlMock = jest.fn().mockResolvedValue(mockCrawlResult);

const aiMock = jest.fn().mockResolvedValue({
  status: "SUCCESS",
  model: "test-model",
  executiveSummary: "Test audit completed.",
  recommendations: [],
});

jest.unstable_mockModule("../src/services/crawler.service.js", () => ({
  crawlWebsite: crawlMock,
}));

jest.unstable_mockModule("../src/services/ai.service.js", () => ({
  generateRecommendations: aiMock,
}));

const { app } = await import("../src/app.js");

describe("SEO Intelligence API", () => {
  test("Health endpoint should return 200", async () => {
    const response = await request(app).get("/api/health");

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });

  test("Missing URL should return 400", async () => {
    const response = await request(app).post("/api/audit").send({});

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });

  test("Non-string URL should return 400", async () => {
    const response = await request(app).post("/api/audit").send({
      url: 12345,
    });

    expect(response.status).toBe(400);
  });

  test("Invalid includeAI value should return 400", async () => {
    const response = await request(app).post("/api/audit").send({
      url: "https://example.com",
      includeAI: "yes",
    });

    expect(response.status).toBe(400);
  });

  test("Unknown endpoint should return 404", async () => {
    const response = await request(app).get("/api/unknown");

    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
  });

  test("Malformed JSON should return 400", async () => {
    const response = await request(app)
      .post("/api/audit")
      .set("Content-Type", "application/json")
      .send('{"url":');

    expect(response.status).toBe(400);
  });

  test("Valid audit should return structured SEO report", async () => {
    const response = await request(app).post("/api/audit").send({
      url: "https://example.com",
      includeAI: false,
    });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);

    expect(response.body.data).toHaveProperty("seoScore");
    expect(response.body.data).toHaveProperty("metrics");
    expect(response.body.data).toHaveProperty("summary");
    expect(response.body.data).toHaveProperty("scoring");

    expect(Object.keys(response.body.data.metrics)).toHaveLength(5);

    expect(response.body.data.ai.status).toBe("SKIPPED");
  });

  test("AI-enabled audit should return recommendations object", async () => {
    const response = await request(app).post("/api/audit").send({
      url: "https://example.com",
      includeAI: true,
    });

    expect(response.status).toBe(200);

    expect(response.body.data.ai.status).toBe("SUCCESS");

    expect(Array.isArray(response.body.data.ai.recommendations)).toBe(true);
  });

  test("AI failure should not prevent SEO report generation", async () => {
    aiMock.mockResolvedValueOnce({
      status: "UNAVAILABLE",
      message: "AI service unavailable",
      executiveSummary: null,
      recommendations: [],
    });

    const response = await request(app).post("/api/audit").send({
      url: "https://example.com",
      includeAI: true,
    });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);

    expect(response.body.data).toHaveProperty("seoScore");

    expect(response.body.data.ai.status).toBe("UNAVAILABLE");
  });
});
