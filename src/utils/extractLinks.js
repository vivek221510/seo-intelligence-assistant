import * as cheerio from "cheerio";
import { normalizeUrl } from "./normalizeUrl.js";

const extractLinks = (html, pageUrl, origin) => {
  const $ = cheerio.load(html);
  const links = new Set();

  let baseUrl = pageUrl;

  const baseHref = $("base[href]").first().attr("href");

  if (baseHref) {
    try {
      baseUrl = new URL(baseHref, pageUrl).href;
    } catch {
      baseUrl = pageUrl;
    }
  }

  $("a[href]").each((index, element) => {
    const href = $(element).attr("href")?.trim();

    if (!href || href.startsWith("#")) {
      return;
    }

    const normalized = normalizeUrl(href, baseUrl);

    if (!normalized) {
      return;
    }

    const url = new URL(normalized);

    if (url.origin !== origin) {
      return;
    }

    links.add(normalized);
  });

  return [...links];
};

export { extractLinks };
