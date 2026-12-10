const analyzeBrokenLinks = (crawlResult) => {
  const totalLinks = crawlResult.summary.internalLinksDiscovered;

  const checkedLinks = crawlResult.summary.internalLinksChecked;

  const brokenLinks = crawlResult.brokenLinks;

  const unverifiedLinks = crawlResult.unverifiedLinks;

  const workingLinks = checkedLinks - brokenLinks.length;

  const score = checkedLinks > 0 ? (workingLinks / checkedLinks) * 100 : null;

  let status;

  if (brokenLinks.length > 0) {
    status = "FAIL";
  } else if (unverifiedLinks.length > 0) {
    status = "INCOMPLETE";
  } else {
    status = "PASS";
  }

  return {
    name: "Broken Internal Links",
    score,
    status,
    totalLinks,
    checkedLinks,
    workingLinks,
    brokenLinkCount: brokenLinks.length,
    unverifiedLinkCount: unverifiedLinks.length,

    verificationCoverage:
      totalLinks > 0
        ? Number(((checkedLinks / totalLinks) * 100).toFixed(2))
        : null,

    results: brokenLinks,
    unverifiedLinks,
  };
};

export { analyzeBrokenLinks };
