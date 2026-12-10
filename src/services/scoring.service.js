import { SCORING_WEIGHTS } from "../config/scoring.config.js";

const calculateScore = (metrics) => {
  let earnedPoints = 0;
  let applicableWeight = 0;

  const breakdown = [];

  for (const [key, weight] of Object.entries(SCORING_WEIGHTS)) {
    const metric = metrics[key];

    if (!metric || !Number.isFinite(metric.score)) {
      breakdown.push({
        metric: key,
        weight,
        score: null,
        earnedPoints: null,
        included: false,
      });

      continue;
    }

    const points = (metric.score / 100) * weight;

    earnedPoints += points;
    applicableWeight += weight;

    breakdown.push({
      metric: key,
      weight,
      score: Number(metric.score.toFixed(2)),
      earnedPoints: Number(points.toFixed(2)),
      included: true,
    });
  }

  const overallScore =
    applicableWeight > 0
      ? Number(((earnedPoints / applicableWeight) * 100).toFixed(2))
      : null;

  let grade;

  if (overallScore === null) {
    grade = "Insufficient Data";
  } else if (overallScore >= 90) {
    grade = "Excellent";
  } else if (overallScore >= 75) {
    grade = "Good";
  } else if (overallScore >= 50) {
    grade = "Needs Improvement";
  } else {
    grade = "Poor";
  }

  return {
    overallScore,
    grade,
    applicableWeight,
    excludedWeight: 100 - applicableWeight,
    breakdown,
  };
};

export { calculateScore };
