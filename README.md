# AI Marketing Intelligence Assistant

A website SEO auditing tool that analyzes technical SEO metrics,
calculates a weighted score, and generates prioritized marketing
recommendations using Gemini AI.

## Features

- Breadth-first website crawling
- Five measurable SEO metrics
- Deterministic weighted scoring
- Page-level audit evidence
- AI-generated 7-day action plan
- Responsive dashboard and JSON report export
- URL validation and centralized error handling

## Tech Stack

- Backend: Node.js, Express.js
- Crawling: Axios, Cheerio, robots-parser
- AI: Google Gemini
- Frontend: HTML, CSS, JavaScript
- Testing: Jest, Supertest

## Setup

Install dependencies:

```bash
npm install
```

Create a `.env` file using `.env.example` as a reference:

```env
PORT=3000
GEMINI_API_KEY=your_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
```

Start the application:

```bash
npm run dev
```

Open `http://localhost:3000`.

The SEO audit works even without a Gemini API key.

## API

### POST /api/audit

Request:

```json
{
  "url": "https://plausible.io",
  "includeAI": true
}
```

Returns the SEO score, metric breakdown, crawl statistics,
page-level findings, warnings and AI recommendations.

### GET /api/health

Returns the API health status.

## Architecture

```text
Frontend
   |
Express Routes
   |
Audit Controller
   |
Website Crawler
   |
SEO Metric Analyzers
   |
Weighted Scoring
   |
Gemini Recommendations
   |
JSON Response
```

ApiError, ApiResponse and asyncHandler provide consistent
response handling and separation of concerns.

## SEO Metrics

| Metric          | Measurement                   | Pass Criteria                                 | Weight |
| --------------- | ----------------------------- | --------------------------------------------- | -----: |
| Metadata        | Title and description lengths | Title: 30-60, Description: 70-160             |    25% |
| Broken Links    | Internal HTTP errors          | Zero confirmed broken links, all verified     |    30% |
| Headings        | HTML heading hierarchy        | One non-empty H1 and valid heading order      |    15% |
| Image Alt       | Alternative text coverage     | At least 90%                                  |    10% |
| Structured Data | Relevant JSON-LD presence     | Recognized schema without JSON parsing errors |    20% |

The overall score is calculated using weighted metric scores.
Non-applicable metrics are excluded and remaining weights
are normalized.

AI does not calculate or modify the SEO score.

## Testing

```bash
npm test
```

46 automated tests cover metric calculations, boundary
conditions, URL validation, scoring and API behavior.

## Limitations

- Maximum 30 audited pages and 200 HTTP requests.
- Same-origin crawling only.
- JavaScript-rendered content is not evaluated.
- Heading and structured data checks are heuristics.
- AI recommendations require human review.

See RESULTS.md for a real website audit.
