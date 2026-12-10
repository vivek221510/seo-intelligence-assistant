import * as cheerio from "cheerio";

const analyzeHeadings = (pages) => {
  const results = [];

  for (const page of pages) {
    const $ = cheerio.load(page.html);

    const headings = [];

    $("h1, h2, h3, h4, h5, h6").each((index, element) => {
      headings.push({
        level: Number(element.tagName.slice(1)),
        text: $(element).text().trim(),
      });
    });

    const h1Headings = headings.filter((heading) => heading.level === 1);

    const issues = [];

    if (h1Headings.length === 0) {
      issues.push("Missing H1 heading");
    }

    if (h1Headings.length > 1) {
      issues.push("Multiple H1 headings");
    }

    if (h1Headings.some((heading) => heading.text.length === 0)) {
      issues.push("Empty H1 heading");
    }

    if (headings.length > 0 && headings[0].level !== 1) {
      issues.push("First heading is not H1");
    }

    for (let i = 1; i < headings.length; i++) {
      const previous = headings[i - 1];
      const current = headings[i];

      if (current.level > previous.level + 1) {
        issues.push(
          `Heading level skipped from H${previous.level} to H${current.level}`,
        );
      }
    }

    results.push({
      url: page.url,
      h1Count: h1Headings.length,
      h1Texts: h1Headings.map((heading) => heading.text),
      totalHeadings: headings.length,
      passed: issues.length === 0,
      issues: [...new Set(issues)],
    });
  }

  const totalPages = results.length;

  const passedPages = results.filter((page) => page.passed).length;

  return {
    name: "Heading Structure",

    score: totalPages ? (passedPages / totalPages) * 100 : null,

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

export { analyzeHeadings };
