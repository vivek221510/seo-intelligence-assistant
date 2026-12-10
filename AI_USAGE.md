# AI Usage

## Tools Used

- ChatGPT: Architecture planning, implementation assistance,
  debugging, test generation and documentation.
- Gemini: Generating marketing recommendations from
  structured crawler evidence.

## AI Mistakes and Corrections

### 1. Unavailable Gemini Model

ChatGPT initially suggested gemini-2.5-flash.
The API returned a 404 error because the model was unavailable
to new users.

The error was identified through server logs and resolved
by switching to gemini-3.5-flash-lite.

### 2. Imprecise Heading Recommendation

An AI recommendation suggested correcting primary headings
to H1 elements. However, the crawler evidence showed that
many affected pages already contained an H1.

The actual flagged issue was heading order, demonstrating
the need to verify AI recommendations against audit evidence.

## Verification

- Tested the application through the browser.
- Executed 46 automated tests successfully.
- Performed a real website audit on Plausible Analytics.
- Reviewed the generated JSON evidence.

## Independent Work

[Describe one part you personally implemented or verified
without AI assistance.]

## With One More Day

I would improve page classification, add controlled crawler
integration tests and strengthen AI evidence validation.
