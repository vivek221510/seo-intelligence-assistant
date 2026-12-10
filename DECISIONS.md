# Engineering Decisions

## Metric Selection

Heading structure, image alternative text and structured data were selected alongside the mandatory metadata and broken-link metrics.

These provide insights into content organization, accessibility and search engine understanding.

## Evidence-Based Scoring

Deterministic weighted scoring ensures transparency and reproducibility.

Weights reflect engineering judgment rather than official search engine ranking formulas.

## Crawling

Breadth-first crawling prioritizes pages closer to the starting URL.

Request, depth and duration limits prevent excessive crawling. Unverified links are reported separately from confirmed broken links.

## AI Integration

OpenRouter was selected to generate structured, evidence-based recommendations.

Responses undergo local validation. AI failure does not interrupt the core SEO audit.

The model's default reasoning behavior is preserved for compatibility.

## Assumptions and Limitations

- Raw HTML is sufficient for an initial SEO audit.
- Image accessibility checks are heuristic.
- JSON-LD detection does not guarantee complete schema validity.
- The initial page is fetched before robots.txt evaluation.
- Limited coverage may affect score reliability.

## Decisions to Revisit

1. Classify marketing, documentation and utility pages separately.
2. Group repeated component-level SEO issues.
3. Introduce coverage-aware scoring.
