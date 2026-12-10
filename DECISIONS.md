# Engineering Decisions

## Metric Selection

- Heading Structure: Helps evaluate content organization
  and accessibility.

- Image Alternative Text: Supports accessibility and helps
  describe image content.

- Structured Data: Helps search engines interpret product
  and business information.

These metrics were selected because they are measurable
from HTML and provide actionable findings.

## Design Decisions

1. Deterministic Scoring

   Scores are calculated from crawler evidence rather than AI
   responses, making them reproducible for the same input data.

2. Bounded BFS Crawling

   Crawling is limited to 30 pages, depth 3 and 200 requests
   to balance coverage, execution time and server load.

3. Incomplete Evidence

   Unverified links are reported separately from broken links.
   Non-applicable metrics are excluded from scoring rather
   than automatically receiving zero or full marks.

4. Graceful Degradation

   AI failure does not prevent the core SEO audit from
   completing.

## Assumptions

- Metadata length limits follow the assignment requirements.
- Metric weights are custom business-oriented choices.
- Heading hierarchy and JSON-LD presence are heuristic checks.
- Empty image alt text requires contextual review.

## Three Decisions to Revisit

1. Page Classification

   Separate marketing pages from login and utility pages,
   since their SEO requirements differ.

2. Component-Level Findings

   Group repeated heading and image issues by shared
   components instead of treating every occurrence separately.

3. Coverage-Aware Scoring

   Reconsider whether partially verified metrics should
   contribute their full weight to the overall score.

## Known Limitations

The initial page is fetched before robots.txt to resolve
the final origin. This ordering should be improved.

The current implementation is intended as a bounded audit
prototype, not a production-grade crawling platform.
