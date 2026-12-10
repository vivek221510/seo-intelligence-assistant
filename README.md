# AI Marketing Intelligence Assistant

An AI-assisted SEO auditing application designed to help marketing teams identify website issues and generate actionable recommendations.

## Objective

The application accepts a website URL, crawls its internal pages, evaluates five SEO metrics, calculates an overall SEO score and generates prioritized recommendations using an LLM.

## SEO Metrics

| Metric                     | Purpose                                       |
| -------------------------- | --------------------------------------------- |
| Title and Meta Description | Evaluate metadata presence and length         |
| Broken Internal Links      | Identify broken internal URLs                 |
| Heading Structure          | Evaluate content organization                 |
| Image Alt Text             | Evaluate image accessibility                  |
| Structured Data            | Evaluate machine-readable website information |

## Technology Stack

- Node.js
- Express.js
- Axios
- Cheerio
- robots-parser
- ipaddr.js
- Gemini API
- HTML, CSS and JavaScript
- Jest and Supertest

## Installation

Install dependencies:

```bash
npm install
```

Create a `.env` file using `.env.example` as a reference.

```env
PORT=3000
GEMINI_API_KEY=your_api_key
```

Start the development server:

```bash
npm run dev
```

## API Endpoints

### Health Check

```http
GET /api/health
```

Checks whether the backend is running.

## Architecture

The application separates controllers, routes, services, metrics, configuration, middleware and reusable utilities.

ApiError, ApiResponse and asyncHandler provide consistent API responses and centralized error handling.

The website crawler uses breadth-first search to discover internal links and prioritize pages closer to the starting page.

SEO metrics and scores will be calculated programmatically. The LLM will only generate recommendations based on the calculated results.

## Crawler Features

- Breadth-first website traversal.
- Same-origin crawling.
- URL normalization and duplicate prevention.
- Response caching.
- HTTP redirect handling.
- robots.txt handling.
- Private IP address validation.
- Broken and unverified link classification.
- Tracking source pages for broken links.
- Configurable crawling limits.
- Crawl coverage and execution statistics.

## Crawler Configuration

| Setting                     | Value            |
| --------------------------- | ---------------- |
| Maximum HTML pages          | 30               |
| Maximum depth               | 3                |
| Maximum HTTP requests       | 200              |
| Request timeout             | 8 seconds        |
| Request delay               | 300 milliseconds |
| Maximum redirects           | 5                |
| Maximum response size       | 2 MB             |
| Target crawl duration limit | 120 seconds      |

## Development Status

- [x] Project initialization
- [x] Dependency installation
- [x] API utilities
- [x] Centralized error handling
- [x] Express server
- [x] URL validation
- [x] URL normalization
- [x] Crawler configuration
- [x] Website crawler
- [x] Broken link detection
- [ ] Remaining SEO metrics
- [ ] SEO scoring
- [ ] AI integration
- [ ] Frontend interface
- [ ] Automated tests

## Current Limitations

- Only static HTML is analyzed.
- Crawling is restricted to the selected website origin.
- Crawl coverage represents audited pages relative to discovered URLs, not the complete website.
- Network failures are reported as unverified rather than broken.
- The initial URL is fetched to establish the final website origin before checking robots.txt.
- DNS resolution may extend execution beyond the target crawl duration.
- SEO scoring and AI recommendations are not yet implemented.
