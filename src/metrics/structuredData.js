import * as cheerio from "cheerio";

const supportedTypes = new Set([
  "Product",
  "ProductGroup",
  "SoftwareApplication",
  "WebApplication",
  "Organization",
  "LocalBusiness",
  "WebSite",
  "WebPage",
  "BreadcrumbList",
  "Article",
  "BlogPosting",
  "FAQPage",
  "Service",
  "Offer",
]);

const getSchemaNodes = (data) => {
  if (Array.isArray(data)) {
    return data.flatMap(getSchemaNodes);
  }

  if (!data || typeof data !== "object") {
    return [];
  }

  const nodes = [];

  if (data["@type"]) {
    nodes.push(data);
  }

  if (data["@graph"]) {
    nodes.push(...getSchemaNodes(data["@graph"]));
  }

  return nodes;
};

const normalizeType = (type) => {
  if (typeof type !== "string") {
    return "";
  }

  return type.replace(/^https?:\/\/schema\.org\//, "");
};

const analyzeStructuredData = (pages) => {
  const results = [];

  for (const page of pages) {
    const $ = cheerio.load(page.html);

    let scriptCount = 0;
    let invalidScripts = 0;

    const schemaTypes = new Set();
    const issues = [];

    $('script[type="application/ld+json"]').each((index, element) => {
      scriptCount++;

      const content = $(element).text();

      try {
        const data = JSON.parse(content);

        const nodes = getSchemaNodes(data);

        for (const node of nodes) {
          const types = Array.isArray(node["@type"])
            ? node["@type"]
            : [node["@type"]];

          for (const type of types) {
            const normalized = normalizeType(type);

            if (normalized) {
              schemaTypes.add(normalized);
            }
          }
        }
      } catch {
        invalidScripts++;

        issues.push(`Invalid JSON-LD in script ${index + 1}`);
      }
    });

    const relevantTypes = [...schemaTypes].filter((type) =>
      supportedTypes.has(type),
    );

    if (scriptCount === 0) {
      issues.push("No JSON-LD structured data found");
    } else if (relevantTypes.length === 0) {
      issues.push("No supported structured data types found");
    }

    const passed = relevantTypes.length > 0 && invalidScripts === 0;

    results.push({
      url: page.url,
      scriptCount,
      invalidScripts,
      schemaTypes: [...schemaTypes],
      relevantTypes,
      passed,
      issues,
    });
  }

  const totalPages = results.length;

  const passedPages = results.filter((page) => page.passed).length;

  return {
    name: "Structured Data",

    score: totalPages > 0 ? (passedPages / totalPages) * 100 : null,

    status:
      totalPages === 0
        ? "NOT_APPLICABLE"
        : passedPages === totalPages
          ? "PASS"
          : "FAIL",

    totalPages,
    passedPages,
    failedPages: totalPages - passedPages,
    results,
  };
};

export { analyzeStructuredData };
