import robotsParser from "robots-parser";

import { ApiError } from "../utils/ApiError.js";
import { validateUrl } from "../utils/validateUrl.js";
import { normalizeUrl } from "../utils/normalizeUrl.js";
import { fetchPage } from "../utils/fetchPage.js";
import { extractLinks } from "../utils/extractLinks.js";

import { CRAWLER_CONFIG } from "../config/crawler.config.js";

const crawlWebsite = async (input) => {
  const startTime = Date.now();

  const context = {
    requestCount: 0,
    deadline: startTime + CRAWLER_CONFIG.MAX_CRAWL_DURATION,
  };

  const validatedUrl = await validateUrl(input);
  const startUrl = normalizeUrl(validatedUrl);

  const warnings = new Set();

  // Resolve the starting website and its redirects.
  const initialResponse = await fetchPage(startUrl, context);

  if (initialResponse.status === null || initialResponse.status >= 400) {
    throw new ApiError(422, "Unable to access the requested website", [
      initialResponse.error || `HTTP ${initialResponse.status}`,
    ]);
  }

  if (
    initialResponse.status < 200 ||
    initialResponse.status >= 300 ||
    !initialResponse.contentType.includes("text/html")
  ) {
    throw new ApiError(422, "The requested URL does not return an HTML page");
  }

  const rootUrl = normalizeUrl(initialResponse.url);
  const origin = new URL(rootUrl).origin;

  const sameOrigin = (url) => new URL(url).origin === origin;

  // Read robots.txt.
  const robotsUrl = `${origin}/robots.txt`;

  const robotsResponse = await fetchPage(robotsUrl, context, sameOrigin);

  let robots = null;

  if (robotsResponse.status === 200) {
    robots = robotsParser(robotsUrl, robotsResponse.html);
  } else if (robotsResponse.status !== 404 && robotsResponse.status !== 410) {
    throw new ApiError(422, "Unable to verify website crawling permissions");
  }

  const isAllowed = (url) => {
    if (!sameOrigin(url)) {
      return false;
    }

    return (
      !robots || robots.isAllowed(url, CRAWLER_CONFIG.USER_AGENT) !== false
    );
  };

  if (!isAllowed(rootUrl)) {
    throw new ApiError(403, "Website crawling is restricted by robots.txt");
  }

  const queue = [
    {
      url: rootUrl,
      depth: 0,
    },
  ];

  const discovered = new Set([rootUrl]);
  const auditedUrls = new Set();

  const pages = [];

  // Stores each link and every page referencing it.
  const linkSources = new Map();

  // Stores HTTP responses to avoid duplicate requests.
  const responseCache = new Map();

  responseCache.set(rootUrl, initialResponse);

  let queueIndex = 0;

  const getResponse = async (url) => {
    if (responseCache.has(url)) {
      return responseCache.get(url);
    }

    if (!isAllowed(url)) {
      return {
        url,
        status: null,
        error: "Blocked by robots.txt or crawl scope",
      };
    }

    const response = await fetchPage(url, context, isAllowed);

    responseCache.set(url, response);

    return response;
  };

  // Breadth-first traversal.
  while (queueIndex < queue.length && pages.length < CRAWLER_CONFIG.MAX_PAGES) {
    if (
      Date.now() >= context.deadline ||
      context.requestCount >= CRAWLER_CONFIG.MAX_REQUESTS
    ) {
      warnings.add("Crawl resource limit reached");
      break;
    }

    const { url, depth } = queue[queueIndex++];

    const response = await getResponse(url);

    if (
      response.status === null ||
      response.status < 200 ||
      response.status >= 300
    ) {
      continue;
    }

    if (!response.contentType.includes("text/html")) {
      continue;
    }

    const finalUrl = normalizeUrl(response.url);

    if (!finalUrl || auditedUrls.has(finalUrl)) {
      continue;
    }

    auditedUrls.add(finalUrl);

    const links = extractLinks(response.html, finalUrl, origin);

    pages.push({
      url: finalUrl,
      depth,
      status: response.status,
      html: response.html,
      internalLinks: links,
    });

    for (const link of links) {
      if (!linkSources.has(link)) {
        linkSources.set(link, new Set());
      }

      linkSources.get(link).add(finalUrl);

      if (!discovered.has(link)) {
        discovered.add(link);

        if (depth < CRAWLER_CONFIG.MAX_DEPTH) {
          queue.push({
            url: link,
            depth: depth + 1,
          });
        }
      }
    }
  }

  if (pages.length >= CRAWLER_CONFIG.MAX_PAGES) {
    warnings.add("Maximum HTML page limit reached");
  }

  if (queueIndex < queue.length) {
    warnings.add("Some queued pages were not audited");
  }

  if (discovered.size > queue.length) {
    warnings.add("Some links exceeded the crawl depth limit");
  }

  const brokenLinks = [];
  const unverifiedLinks = [];
  const redirectedLinks = [];

  let checkedLinks = 0;

  // Check discovered links, including links not audited
  // as full HTML pages.
  for (const [url, sources] of linkSources) {
    const foundOn = [...sources];

    let response;

    if (responseCache.has(url)) {
      response = responseCache.get(url);
    } else if (
      Date.now() >= context.deadline ||
      context.requestCount >= CRAWLER_CONFIG.MAX_REQUESTS
    ) {
      response = {
        status: null,
        error: "Crawl resource limit reached",
      };
    } else {
      response = await getResponse(url);
    }

    if (response.status === null) {
      unverifiedLinks.push({
        url,
        foundOn,
        reason: response.error,
      });

      continue;
    }

    checkedLinks++;

    if (response.status >= 400 && response.status <= 599) {
      brokenLinks.push({
        url,
        status: response.status,
        foundOn,
        affectedPages: foundOn.length,
      });

      if ([403, 429].includes(response.status)) {
        warnings.add(
          "Some HTTP errors may indicate access restrictions or rate limiting",
        );
      }
    } else if (response.redirected) {
      redirectedLinks.push({
        url,
        destination: response.url,
        status: response.status,
        foundOn,
      });
    }
  }

  brokenLinks.sort((a, b) => b.affectedPages - a.affectedPages);

  if (unverifiedLinks.length > 0) {
    warnings.add("Some internal links could not be verified");
  }

  const crawlCoverage = Number(
    ((pages.length / discovered.size) * 100).toFixed(2),
  );

  return {
    website: rootUrl,
    auditedAt: new Date().toISOString(),

    summary: {
      pagesDiscovered: discovered.size,
      pagesAudited: pages.length,
      internalLinksDiscovered: linkSources.size,
      internalLinksChecked: checkedLinks,
      brokenLinks: brokenLinks.length,
      unverifiedLinks: unverifiedLinks.length,
      redirectedLinks: redirectedLinks.length,
      totalRequests: context.requestCount,
      crawlCoverage,
      durationMs: Date.now() - startTime,
    },

    pages,
    brokenLinks,
    unverifiedLinks,
    redirectedLinks,
    warnings: [...warnings],
  };
};

export { crawlWebsite };
