# AI Marketing Intelligence Assistant

An SEO auditing application that analyzes websites, calculates evidence-based SEO scores and generates prioritized marketing recommendations using OpenRouter.

## Features

- Automated website crawling
- Five measurable SEO metrics
- Deterministic weighted scoring
- AI-generated weekly action plan
- URL validation and private IP restrictions
- Downloadable JSON reports
- Responsive dashboard
- Graceful AI failure handling

## Technology Stack

Node.js, Express.js, Axios, Cheerio, OpenRouter API, HTML, CSS, JavaScript, Jest and Supertest.

## Setup

1. Install dependencies: `npm install`
2. Create `.env` using `.env.example`.
3. Configure `OPENROUTER_API_KEY` and `OPENROUTER_MODEL`.
4. Start the server: `npm run dev`
5. Open `http://localhost:3000`.

## Architecture

Frontend → Routes → Controller → Crawler → Metric Analyzers → Scoring Service → OpenRouter → JSON Response

Reusable utilities include ApiError, ApiResponse and asyncHandler.

## SEO Metrics

| Metric            | Weight | Criteria                                                |
| ----------------- | -----: | ------------------------------------------------------- |
| Metadata          |    25% | Title: 30–60 characters; description: 70–160 characters |
| Broken Links      |    30% | Zero confirmed broken internal links                    |
| Heading Structure |    15% | Proper H1 and heading hierarchy                         |
| Image Alt Text    |    10% | At least 90% coverage                                   |
| Structured Data   |    20% | Recognized, parseable JSON-LD                           |

Scores are calculated from crawler evidence. Non-applicable metrics are excluded and applicable weights are normalized.

OpenRouter generates recommendations but does not determine SEO scores.

## API

`POST /api/audit`

Request:

```json
{
  "url": "https://plausible.io",
  "includeAI": true
}
```

`GET /api/health`

## Testing

Run `npm test`.

The project includes 46 automated tests covering metrics, scoring, URL validation and API behavior.

## Limitations

- Maximum 30 audited pages and 200 HTTP requests.
- No JavaScript rendering.
- Limited crawl coverage may affect score reliability.
- Free AI model availability depends on provider capacity.
- AI recommendations require human review.

See RESULTS.md for real-world audit findings.
