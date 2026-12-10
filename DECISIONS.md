# Engineering Decisions

## Architecture

- Node.js and Express were selected to reduce development complexity.
- A database is not required because the application performs on-demand audits.
- Application configuration and server initialization are separated to simplify automated testing.
- Reusable API utilities maintain consistent responses and error handling.

## URL Handling

- URLs without a protocol are accepted by assuming HTTPS.
- Private and restricted IP addresses are rejected to reduce SSRF risks.
- Known marketing tracking parameters are removed to reduce duplicate crawling.
- Other query parameters are preserved because they may represent different page content.
- Trailing slashes and path casing are preserved to avoid changing URL semantics.

## Ambiguities and Assumptions

The assignment does not specify crawl depth, page limits, request limits or scoring weights.

The initial crawler configuration uses:

- Maximum pages: 30
- Maximum depth: 3
- Maximum requests: 200
- Request timeout: 8 seconds
- Request delay: 300 milliseconds
- Maximum crawl duration: 120 seconds

These limits are intended to balance audit usefulness, execution time and responsible resource consumption.

The initial implementation will focus on static HTML rather than browser-rendered JavaScript content.

## Decisions to Revisit

1. Whether crawl limits should adapt to website size.
2. Whether JavaScript-rendered websites require browser-based crawling.
3. Whether scoring weights accurately reflect marketing priorities.
