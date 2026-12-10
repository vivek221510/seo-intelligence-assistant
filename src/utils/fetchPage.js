import axios from "axios";
import http from "node:http";
import https from "node:https";
import dns from "node:dns/promises";

import { validateUrl, isPublicIP } from "./validateUrl.js";
import { CRAWLER_CONFIG } from "../config/crawler.config.js";

const safeLookup = (hostname, options, callback) => {
  dns
    .lookup(hostname, { all: true })
    .then((addresses) => {
      if (
        addresses.length === 0 ||
        addresses.some(({ address }) => !isPublicIP(address))
      ) {
        throw new Error("Restricted network address");
      }

      const family = typeof options === "number" ? options : options?.family;

      const available = family
        ? addresses.filter((item) => item.family === family)
        : addresses;

      if (!available.length) {
        throw new Error("No suitable IP address");
      }

      if (options?.all) {
        return callback(null, available);
      }

      callback(null, available[0].address, available[0].family);
    })
    .catch(callback);
};

const httpAgent = new http.Agent({
  lookup: safeLookup,
});

const httpsAgent = new https.Agent({
  lookup: safeLookup,
});

const fetchPage = async (input, context, allowUrl = () => true) => {
  let currentUrl = input;
  const redirectHistory = new Set();

  try {
    for (let i = 0; i <= CRAWLER_CONFIG.MAX_REDIRECTS; i++) {
      if (redirectHistory.has(currentUrl)) {
        return {
          status: null,
          error: "Redirect loop detected",
        };
      }

      redirectHistory.add(currentUrl);

      if (!allowUrl(currentUrl)) {
        return {
          status: null,
          error: "Destination outside allowed crawl scope",
        };
      }

      if (context.requestCount >= CRAWLER_CONFIG.MAX_REQUESTS) {
        return {
          status: null,
          error: "Request limit reached",
        };
      }

      await validateUrl(currentUrl);

      const remainingTime = context.deadline - Date.now();

      if (remainingTime <= 0) {
        return {
          status: null,
          error: "Crawl time limit reached",
        };
      }

      const delay = Math.min(CRAWLER_CONFIG.REQUEST_DELAY, remainingTime);

      await new Promise((resolve) => setTimeout(resolve, delay));

      const timeout = Math.min(
        CRAWLER_CONFIG.REQUEST_TIMEOUT,
        context.deadline - Date.now(),
      );

      if (timeout <= 0) {
        return {
          status: null,
          error: "Crawl time limit reached",
        };
      }

      context.requestCount++;

      const response = await axios.get(currentUrl, {
        timeout,
        signal: AbortSignal.timeout(timeout),
        maxRedirects: 0,
        maxContentLength: CRAWLER_CONFIG.MAX_RESPONSE_SIZE,
        responseType: "text",
        validateStatus: () => true,
        httpAgent,
        httpsAgent,
        proxy: false,
        headers: {
          "User-Agent": CRAWLER_CONFIG.USER_AGENT,
        },
      });

      if (
        [301, 302, 303, 307, 308].includes(response.status) &&
        response.headers.location
      ) {
        if (i === CRAWLER_CONFIG.MAX_REDIRECTS) {
          return {
            status: null,
            error: "Maximum redirects exceeded",
          };
        }

        currentUrl = new URL(response.headers.location, currentUrl).href;

        continue;
      }

      return {
        url: currentUrl,
        status: response.status,
        contentType: response.headers["content-type"] || "",
        html: typeof response.data === "string" ? response.data : "",
        redirected: redirectHistory.size > 1,
      };
    }
  } catch (error) {
    return {
      url: currentUrl,
      status: null,
      error: error.message,
    };
  }

  return {
    status: null,
    error: "Unable to fetch URL",
  };
};

export { fetchPage };
