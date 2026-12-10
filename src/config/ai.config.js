const AI_CONFIG = Object.freeze({
  MODEL: process.env.OPENROUTER_MODEL || "meta/muse-ember-1.1:free",
  API_URL: "https://openrouter.ai/api/v1/chat/completions",
  TIMEOUT: 60000,
  MAX_EVIDENCE_PER_METRIC: 5,
  MAX_RECOMMENDATIONS: 5,
});

export { AI_CONFIG };
