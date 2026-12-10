const AI_CONFIG = Object.freeze({
  MODEL: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",

  TIMEOUT: 30000,

  MAX_EVIDENCE_PER_METRIC: 10,

  MAX_RECOMMENDATIONS: 5,
});

export { AI_CONFIG };
