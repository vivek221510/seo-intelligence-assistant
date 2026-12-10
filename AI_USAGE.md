# AI Usage

## Tools Used

- ChatGPT: Development, debugging, testing and documentation assistance.
- OpenRouter: SEO recommendation generation.

## AI-Assisted Development

AI assisted with application architecture, crawler implementation, metric analyzers, API development, frontend and automated tests.

The application uses deterministic scoring. OpenRouter interprets collected evidence and generates actionable recommendations.

## AI Mistakes and Corrections

### 1. Unavailable Model

ChatGPT initially recommended a Gemini model that returned a 404 error.

API testing identified the compatibility issue. A supported model was selected, and the application was later migrated to OpenRouter due to service availability problems.

### 2. Reasoning Configuration

ChatGPT suggested explicitly disabling reasoning during OpenRouter integration.

Testing showed that recommendations worked when the model's default reasoning behavior was preserved. The explicit reasoning parameter was removed.

## Verification

- Automated tests
- Browser testing
- Real-world website auditing
- Independent API connectivity testing
- Review of generated recommendations

## Independent Work

My primary contribution was guiding the project's development, making engineering decisions and critically evaluating AI-generated solutions rather than accepting them blindly.

I guided the backend architecture, prioritized maintainability and reliability, and made implementation decisions based on project requirements and practical limitations.

I independently tested different website URLs, examined API responses and verified application behavior. During OpenRouter integration, I identified that preserving the model's default reasoning behavior produced successful responses.

I also evaluated the application's performance, reviewed audit findings and ran automated tests to verify functionality.

Throughout the project, I used AI as a development assistant while retaining ownership of the project direction, decision-making, problem-solving and final verification.

## With One More Day

I would improve crawl coverage, page classification, repeated issue grouping and AI response validation.
