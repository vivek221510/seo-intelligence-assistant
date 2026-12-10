import { describe, test, expect } from "@jest/globals";

import { analyzeMetadata } from "../src/metrics/metadata.js";
import { analyzeBrokenLinks } from "../src/metrics/brokenLinks.js";
import { analyzeHeadings } from "../src/metrics/headings.js";
import { analyzeImageAlt } from "../src/metrics/imageAlt.js";
import { analyzeStructuredData } from "../src/metrics/structuredData.js";

function createPage(html) {
  return {
    url: "https://example.com/",
    html,
  };
}

describe("Title and Meta Description", () => {
  test("Valid title and description should pass", () => {
    const pages = [
      createPage(`
                <html>
                    <head>
                        <title>${"A".repeat(40)}</title>
                        <meta name="description"
                              content="${"B".repeat(100)}">
                    </head>
                </html>
            `),
    ];

    const result = analyzeMetadata(pages);

    expect(result.score).toBe(100);
    expect(result.status).toBe("PASS");
  });

  test("Missing title and description should fail", () => {
    const pages = [createPage("<html><body>Hello</body></html>")];

    const result = analyzeMetadata(pages);

    expect(result.score).toBe(0);
    expect(result.status).toBe("FAIL");
  });

  test("Minimum allowed metadata lengths should pass", () => {
    const pages = [
      createPage(`
                <title>${"A".repeat(30)}</title>
                <meta name="description"
                      content="${"B".repeat(70)}">
            `),
    ];

    const result = analyzeMetadata(pages);

    expect(result.score).toBe(100);
  });

  test("Maximum allowed metadata lengths should pass", () => {
    const pages = [
      createPage(`
                <title>${"A".repeat(60)}</title>
                <meta name="description"
                      content="${"B".repeat(160)}">
            `),
    ];

    const result = analyzeMetadata(pages);

    expect(result.score).toBe(100);
  });

  test("Metadata exceeding maximum lengths should fail", () => {
    const pages = [
      createPage(`
                <title>${"A".repeat(61)}</title>
                <meta name="description"
                      content="${"B".repeat(161)}">
            `),
    ];

    const result = analyzeMetadata(pages);

    expect(result.score).toBe(0);
  });

  test("Empty page collection should not receive a perfect score", () => {
    const result = analyzeMetadata([]);

    expect(result.score).toBeNull();
  });
});

describe("Broken Internal Links", () => {
  test("All working links should receive full score", () => {
    const crawlResult = {
      summary: {
        internalLinksDiscovered: 10,
        internalLinksChecked: 10,
      },
      brokenLinks: [],
      unverifiedLinks: [],
    };

    const result = analyzeBrokenLinks(crawlResult);

    expect(result.score).toBe(100);
    expect(result.status).toBe("PASS");
  });

  test("Two broken links out of ten should receive 80", () => {
    const crawlResult = {
      summary: {
        internalLinksDiscovered: 10,
        internalLinksChecked: 10,
      },
      brokenLinks: [
        {
          url: "https://example.com/missing",
          status: 404,
          foundOn: ["https://example.com/"],
        },
        {
          url: "https://example.com/error",
          status: 500,
          foundOn: ["https://example.com/"],
        },
      ],
      unverifiedLinks: [],
    };

    const result = analyzeBrokenLinks(crawlResult);

    expect(result.score).toBe(80);
    expect(result.status).toBe("FAIL");
    expect(result.brokenLinkCount).toBe(2);
  });

  test("Unverified links should not be treated as confirmed broken links", () => {
    const crawlResult = {
      summary: {
        internalLinksDiscovered: 10,
        internalLinksChecked: 8,
      },
      brokenLinks: [],
      unverifiedLinks: [
        {
          url: "https://example.com/page1",
          reason: "Timeout",
        },
        {
          url: "https://example.com/page2",
          reason: "Blocked by robots.txt",
        },
      ],
    };

    const result = analyzeBrokenLinks(crawlResult);

    expect(result.status).toBe("INCOMPLETE");
    expect(result.brokenLinkCount).toBe(0);
    expect(result.unverifiedLinkCount).toBe(2);
    expect(result.verificationCoverage).toBe(80);
  });
});

describe("Heading Structure", () => {
  test("Correct heading hierarchy should pass", () => {
    const pages = [
      createPage(`
                <h1>Product Overview</h1>
                <h2>Features</h2>
                <h3>Performance</h3>
                <h2>Pricing</h2>
            `),
    ];

    const result = analyzeHeadings(pages);

    expect(result.score).toBe(100);
    expect(result.status).toBe("PASS");
  });

  test("Missing H1 should fail", () => {
    const pages = [createPage("<h2>Product Features</h2>")];

    const result = analyzeHeadings(pages);

    expect(result.score).toBe(0);
    expect(result.status).toBe("FAIL");
  });

  test("Skipped heading levels should fail", () => {
    const pages = [
      createPage(`
                <h1>Product Overview</h1>
                <h3>Features</h3>
            `),
    ];

    const result = analyzeHeadings(pages);

    expect(result.status).toBe("FAIL");
  });
});

describe("Image Alternative Text", () => {
  test("Images with meaningful alt text should pass", () => {
    const pages = [
      createPage(`
                <img src="product.png"
                     alt="Wireless headphones">

                <img src="case.png"
                     alt="Charging case">
            `),
    ];

    const result = analyzeImageAlt(pages);

    expect(result.score).toBe(100);
    expect(result.status).toBe("PASS");
  });

  test("Missing alt text should reduce score", () => {
    const pages = [
      createPage(`
                <img src="product.png"
                     alt="Wireless headphones">

                <img src="case.png">
            `),
    ];

    const result = analyzeImageAlt(pages);

    expect(result.score).toBe(50);
    expect(result.status).toBe("FAIL");
  });

  test("Explicitly decorative images should be excluded", () => {
    const pages = [
      createPage(`
                <img src="product.png"
                     alt="Wireless headphones">

                <img src="decoration.png"
                     alt=""
                     role="presentation">
            `),
    ];

    const result = analyzeImageAlt(pages);

    expect(result.score).toBe(100);
    expect(result.decorativeImages).toBe(1);
  });

  test("Page without images should be not applicable", () => {
    const pages = [createPage("<h1>Product Overview</h1>")];

    const result = analyzeImageAlt(pages);

    expect(result.score).toBeNull();
    expect(result.status).toBe("NOT_APPLICABLE");
  });
});

describe("Structured Data", () => {
  test("Valid Product JSON-LD should pass", () => {
    const pages = [
      createPage(`
                <script type="application/ld+json">
                    {
                        "@context": "https://schema.org",
                        "@type": "Product",
                        "name": "Wireless Headphones"
                    }
                </script>
            `),
    ];

    const result = analyzeStructuredData(pages);

    expect(result.score).toBe(100);
    expect(result.status).toBe("PASS");
  });

  test("Invalid JSON-LD should fail", () => {
    const pages = [
      createPage(`
                <script type="application/ld+json">
                    { invalid JSON }
                </script>
            `),
    ];

    const result = analyzeStructuredData(pages);

    expect(result.score).toBe(0);
    expect(result.status).toBe("FAIL");
  });

  test("Missing structured data should fail", () => {
    const pages = [createPage("<h1>Product Overview</h1>")];

    const result = analyzeStructuredData(pages);

    expect(result.score).toBe(0);
  });
});
