import * as cheerio from "cheerio";

const analyzeMetadata = (pages) => {
  const results = [];

  for (const page of pages) {
    const $ = cheerio.load(page.html);

    const title = $("title").first().text().trim();

    const description =
      $('meta[name="description" i]').first().attr("content")?.trim() || "";

    const titleLength = [...title].length;
    const descriptionLength = [...description].length;

    const titlePassed = titleLength >= 30 && titleLength <= 60;

    const descriptionPassed =
      descriptionLength >= 70 && descriptionLength <= 160;

    const issues = [];

    if (!title) {
      issues.push("Missing title");
    } else if (!titlePassed) {
      issues.push("Title length must be 30-60 characters");
    }

    if (!description) {
      issues.push("Missing meta description");
    } else if (!descriptionPassed) {
      issues.push("Meta description length must be 70-160 characters");
    }

    results.push({
      url: page.url,
      title,
      titleLength,
      titlePassed,
      description,
      descriptionLength,
      descriptionPassed,
      passed: titlePassed && descriptionPassed,
      issues,
    });
  }

  const totalPages = results.length;

  const passedPages = results.filter((page) => page.passed).length;

  const score = totalPages ? (passedPages / totalPages) * 100 : null;

  return {
    name: "Title and Meta Description",
    score,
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

export { analyzeMetadata };
