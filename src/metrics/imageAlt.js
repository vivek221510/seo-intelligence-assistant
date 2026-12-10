import * as cheerio from "cheerio";

const analyzeImageAlt = (pages) => {
  const results = [];

  let totalImages = 0;
  let totalValidImages = 0;
  let totalDecorativeImages = 0;

  for (const page of pages) {
    const $ = cheerio.load(page.html);

    let imageCount = 0;
    let validImages = 0;
    let decorativeImages = 0;

    const issues = [];

    $("img").each((index, element) => {
      const image = $(element);

      const src =
        image.attr("src") ||
        image.attr("data-src") ||
        image.attr("srcset") ||
        "Unknown image source";

      const alt = image.attr("alt");

      const role = image.attr("role");

      const ariaHidden = image.attr("aria-hidden") === "true";

      const isDecorative =
        alt === "" &&
        (role === "presentation" || role === "none" || ariaHidden);

      if (isDecorative) {
        decorativeImages++;
        return;
      }

      imageCount++;

      if (alt !== undefined && alt.trim()) {
        validImages++;
      } else {
        issues.push({
          src,
          reason:
            alt === undefined
              ? "Missing alt attribute"
              : "Empty alt text requires review",
        });
      }
    });

    totalImages += imageCount;
    totalValidImages += validImages;
    totalDecorativeImages += decorativeImages;

    const score = imageCount > 0 ? (validImages / imageCount) * 100 : null;

    results.push({
      url: page.url,
      totalImages: imageCount,
      validImages,
      decorativeImages,
      imagesNeedingReview: imageCount - validImages,
      score,
      status: score === null ? "NOT_APPLICABLE" : score >= 90 ? "PASS" : "FAIL",
      issues,
    });
  }

  const score = totalImages > 0 ? (totalValidImages / totalImages) * 100 : null;

  return {
    name: "Image Alternative Text",
    score,

    status: score === null ? "NOT_APPLICABLE" : score >= 90 ? "PASS" : "FAIL",

    totalImages,
    validImages: totalValidImages,
    decorativeImages: totalDecorativeImages,
    imagesNeedingReview: totalImages - totalValidImages,

    results,
  };
};

export { analyzeImageAlt };
