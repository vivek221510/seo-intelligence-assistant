# Engineering Decisions

## Architecture

- Node.js and Express reduce implementation complexity.
- No database is required for on-demand audits.
- Application configuration and server initialization are separated for testing.
- Reusable API utilities provide consistent responses.

## URL Handling and Crawling

- Missing protocols default to HTTPS.
- Private IP addresses are rejected during validation and connection resolution to reduce SSRF risks.
- Tracking parameters are removed, while content-related parameters, path casing and trailing slashes are preserved.
- BFS prioritizes pages closer to the starting page.
- A queue index avoids repeatedly shifting array elements.
- Response caching reduces redundant HTTP requests.
- The final starting URL establishes the website origin.
- Relative links respect the HTML base element.

## Ambiguities and Assumptions

The assignment does not define crawl limits, internal website boundaries or handling of network failures.

The crawler uses 30 pages, three levels of depth, 200 requests and a target duration of 120 seconds.

Internal links are defined as same-origin URLs.

HTTP 4xx and 5xx responses are classified as broken. Network failures, blocked destinations and unchecked URLs are classified as unverified.

Broken links retain their source pages to help prioritize widespread issues.

Coverage is measured against discovered URLs rather than the unknown total number of website pages.

## Decisions to Revisit

1. Adaptive crawl limits and more accurate coverage measurement.
2. Browser-based crawling for JavaScript-rendered websites.
3. SEO scoring weights and their relationship to business priorities.
