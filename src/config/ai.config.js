const AI_CONFIG = Object.freeze({
  MODEL: process.env.OPENROUTER_MODEL || "openrouter/free",
  API_URL: "https://openrouter.ai/api/v1/chat/completions",
  TIMEOUT: 30000,
  MAX_EVIDENCE_PER_METRIC: 10,
  MAX_RECOMMENDATIONS: 5,
});

export { AI_CONFIG };
