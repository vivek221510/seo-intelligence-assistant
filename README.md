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
- Gemini API
- HTML, CSS and JavaScript
- Jest and Supertest

## Installation

Install project dependencies:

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

The application follows a modular architecture that separates controllers, routes, services, metrics, configuration, middleware and reusable utilities.

ApiError, ApiResponse and asyncHandler provide consistent API responses and centralized error handling.

The crawler will use breadth-first search to discover internal website pages.

SEO metrics and scores will be calculated using deterministic programming logic. The LLM will only generate recommendations based on the calculated results.

## Development Status

- [x] Project initialization
- [x] Dependency installation
- [x] API utilities
- [x] Centralized error handling
- [x] Express server
- [x] URL validation
- [x] URL normalization
- [x] Crawler configuration
- [ ] Website crawler
- [ ] SEO metrics
- [ ] SEO scoring
- [ ] AI integration
- [ ] Frontend interface
- [ ] Automated tests

## Current Limitations

The application is under development. Website crawling, SEO analysis and AI recommendations are not yet implemented.
