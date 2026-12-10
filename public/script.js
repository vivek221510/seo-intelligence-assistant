const $ = (id) => document.getElementById(id);

const auditForm = $("auditForm");
const auditButton = $("auditButton");

let currentReport = null;
let loadingTimer = null;

const metricDescriptions = {
  metadata: "Title and description quality",

  brokenLinks: "Internal link reliability",

  headings: "Content hierarchy",

  imageAlt: "Image accessibility",

  structuredData: "Machine-readable information",
};

const statusClasses = {
  PASS: "pass",
  FAIL: "fail",
  INCOMPLETE: "incomplete",
  NOT_APPLICABLE: "neutral",
  SUCCESS: "success",
  UNAVAILABLE: "unavailable",
  SKIPPED: "neutral",
  HIGH: "high",
  MEDIUM: "medium",
  LOW: "low",
};

function createElement(tag, className, text) {
  const element = document.createElement(tag);

  if (className) {
    element.className = className;
  }

  if (text !== undefined && text !== null) {
    element.textContent = String(text);
  }

  return element;
}

function createBadge(status) {
  return createElement(
    "span",
    `badge ${statusClasses[status] || "neutral"}`,
    String(status).replaceAll("_", " "),
  );
}

function formatScore(score) {
  if (!Number.isFinite(score)) {
    return "N/A";
  }

  return Number(score.toFixed(2)).toString();
}

function getScoreColor(score) {
  if (!Number.isFinite(score)) {
    return "#64748b";
  }

  if (score >= 90) return "#34d399";
  if (score >= 75) return "#60a5fa";
  if (score >= 50) return "#fbbf24";

  return "#fb7185";
}

function clampPercentage(value) {
  return Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 0;
}

function startLoading() {
  $("loadingSection").classList.remove("hidden");
  $("dashboard").classList.add("hidden");
  $("errorBox").classList.add("hidden");

  auditButton.disabled = true;
  auditButton.textContent = "Auditing...";

  const startedAt = Date.now();

  $("elapsedTime").textContent = "Elapsed time: 0s";

  $("loadingMessage").textContent = "Starting website audit...";

  loadingTimer = setInterval(() => {
    const seconds = Math.floor((Date.now() - startedAt) / 1000);

    $("elapsedTime").textContent = `Elapsed time: ${seconds}s`;

    if (seconds < 10) {
      $("loadingMessage").textContent = "Audit request is being processed...";
    } else if (seconds < 60) {
      $("loadingMessage").textContent =
        "Checking website pages and SEO evidence...";
    } else {
      $("loadingMessage").textContent =
        "Still processing. Larger audits may take longer.";
    }
  }, 1000);
}

function stopLoading() {
  clearInterval(loadingTimer);

  $("loadingSection").classList.add("hidden");

  auditButton.disabled = false;
  auditButton.textContent = "Run SEO Audit →";
}

function showError(message) {
  $("errorBox").textContent = message;
  $("errorBox").classList.remove("hidden");
}

function renderOverview(report) {
  $("auditedWebsite").textContent = report.website;

  $("auditDate").textContent = `Audited on ${new Date(
    report.auditedAt,
  ).toLocaleString()}`;

  $("scoreValue").textContent = formatScore(report.seoScore);

  $("scoreGrade").textContent = report.grade;

  $("scoreGrade").style.color = getScoreColor(report.seoScore);

  $("scoreRing").style.setProperty(
    "--score",
    `${clampPercentage(report.seoScore)}%`,
  );

  $("scoreRing").style.setProperty(
    "--score-color",
    getScoreColor(report.seoScore),
  );

  $("confidenceLabel").textContent =
    `Audit confidence: ${report.auditConfidence}`;

  const summary = report.summary;

  const statistics = [
    ["URLs Discovered", summary.pagesDiscovered],

    ["Pages Audited", summary.pagesAudited],

    ["Links Checked", summary.internalLinksChecked],

    ["Broken Links", summary.brokenLinks],

    ["Unverified Links", summary.unverifiedLinks],

    ["Audit Duration", `${(report.executionTimeMs / 1000).toFixed(1)}s`],
  ];

  const grid = $("statisticsGrid");

  grid.replaceChildren();

  for (const [label, value] of statistics) {
    const card = createElement("div", "stat-card");

    card.append(
      createElement("strong", "", value),

      createElement("span", "", label),
    );

    grid.appendChild(card);
  }

  $("coverageValue").textContent = `${formatScore(summary.crawlCoverage)}%`;

  $("coverageBar").style.width = `${clampPercentage(summary.crawlCoverage)}%`;
}

function renderWarnings(report) {
  const section = $("warningsSection");
  const list = $("warningsList");

  list.replaceChildren();

  if (!report.warnings?.length) {
    section.classList.add("hidden");
    return;
  }

  for (const warning of report.warnings) {
    list.appendChild(createElement("li", "", warning));
  }

  section.classList.remove("hidden");
}

function renderMetrics(report) {
  const grid = $("metricsGrid");

  grid.replaceChildren();

  for (const [key, metric] of Object.entries(report.metrics)) {
    const card = createElement("article", "metric-card");

    const title = createElement("h3", "", metric.name);

    const score = createElement(
      "strong",
      "metric-score",
      formatScore(metric.score),
    );

    score.style.color = getScoreColor(metric.score);

    const badge = createBadge(metric.status);

    const progress = createElement("div", "progress-track");

    const progressBar = createElement("div");

    progressBar.style.width = `${clampPercentage(metric.score)}%`;

    progressBar.style.background = getScoreColor(metric.score);

    progress.appendChild(progressBar);

    const description = createElement(
      "p",
      "metric-description",
      metricDescriptions[key] || "",
    );

    const scoring = report.scoring.breakdown.find(
      (item) => item.metric === key,
    );

    const weight = createElement(
      "p",
      "metric-weight",
      scoring?.included
        ? `Weight: ${scoring.weight}%`
        : "Excluded from scoring",
    );

    card.append(title, score, badge, progress, description, weight);

    grid.appendChild(card);
  }
}

function appendText(parent, label, value) {
  if (value === undefined || value === null) {
    return;
  }

  const paragraph = createElement("p");

  paragraph.append(
    createElement("strong", "", `${label}: `),

    document.createTextNode(String(value)),
  );

  parent.appendChild(paragraph);
}

function appendList(parent, items) {
  if (!Array.isArray(items) || !items.length) {
    return;
  }

  const list = createElement("ul");

  for (const item of items) {
    list.appendChild(createElement("li", "", item));
  }

  parent.appendChild(list);
}

function renderFinding(result, key) {
  const card = createElement("div", "finding-item");

  card.appendChild(createElement("div", "finding-url", result.url));

  if (key === "metadata") {
    appendText(card, "Title", result.title || "Missing");

    appendText(card, "Title length", result.titleLength);

    appendText(card, "Meta description", result.description || "Missing");

    appendText(card, "Description length", result.descriptionLength);
  }

  if (key === "headings") {
    appendText(card, "H1 count", result.h1Count);

    appendText(card, "H1 headings", result.h1Texts?.join(", ") || "None");

    appendText(card, "Total headings", result.totalHeadings);
  }

  if (key === "imageAlt") {
    appendText(card, "Applicable images", result.totalImages);

    appendText(card, "Images needing review", result.imagesNeedingReview);

    appendText(card, "Decorative images", result.decorativeImages);
  }

  if (key === "structuredData") {
    appendText(card, "JSON-LD scripts", result.scriptCount);

    appendText(card, "Schema types", result.schemaTypes?.join(", ") || "None");

    appendText(card, "Invalid scripts", result.invalidScripts);
  }

  if (key === "brokenLinks") {
    appendText(card, "HTTP status", result.status);

    appendText(card, "Affected pages", result.affectedPages);

    if (result.foundOn?.length) {
      appendText(card, "Found on", "");
      appendList(card, result.foundOn);
    }
  }

  if (result.issues?.length) {
    const issues = result.issues.map((issue) =>
      typeof issue === "string" ? issue : `${issue.reason}: ${issue.src}`,
    );

    appendList(card, issues);
  }

  return card;
}

function renderFindings(report) {
  const container = $("findingsContainer");

  container.replaceChildren();

  for (const [key, metric] of Object.entries(report.metrics)) {
    const details = createElement("details", "finding-group");

    const issues = metric.results.filter(
      (result) =>
        result.passed === false ||
        result.status === "FAIL" ||
        (typeof result.status === "number" && result.status >= 400),
    );

    const unverified =
      key === "brokenLinks" ? metric.unverifiedLinks || [] : [];

    const summary = createElement(
      "summary",
      "",
      `${metric.name} — ${issues.length} flagged records` +
        (unverified.length ? `, ${unverified.length} unverified` : ""),
    );

    const content = createElement("div", "finding-content");

    if (!issues.length && !unverified.length) {
      content.appendChild(
        createElement(
          "p",
          "muted",
          metric.score === null
            ? "No applicable scoring data."
            : "No issues identified by this metric.",
        ),
      );
    }

    for (const issue of issues) {
      content.appendChild(renderFinding(issue, key));
    }

    if (unverified.length) {
      content.appendChild(createElement("h3", "", "Unverified Internal Links"));

      for (const item of unverified) {
        const card = createElement("div", "finding-item");

        card.appendChild(createElement("div", "finding-url", item.url));

        appendText(card, "Reason", item.reason);

        appendText(card, "Found on", "");

        appendList(card, item.foundOn);

        content.appendChild(card);
      }
    }

    details.append(summary, content);

    container.appendChild(details);
  }
}

function createRecommendationField(label, value) {
  const field = createElement("div", "recommendation-field");

  field.appendChild(createElement("h4", "", label));

  if (Array.isArray(value)) {
    appendList(field, value);
  } else {
    field.appendChild(createElement("p", "", value || "Not provided"));
  }

  return field;
}

function renderAI(report) {
  const ai = report.ai;

  const status = $("aiStatus");
  const summary = $("aiSummary");

  const container = $("recommendationsContainer");

  status.className = `badge ${statusClasses[ai.status] || "neutral"}`;

  status.textContent = ai.status;

  container.replaceChildren();

  summary.textContent =
    ai.executiveSummary || ai.message || "No AI summary available.";

  if (!ai.recommendations?.length) {
    container.appendChild(
      createElement(
        "p",
        "muted",
        ai.status === "SUCCESS"
          ? "No additional actions were recommended."
          : "AI recommendations are currently unavailable or disabled.",
      ),
    );

    return;
  }

  for (const recommendation of ai.recommendations) {
    const card = createElement("article", "recommendation-card");

    const header = createElement("div", "recommendation-header");

    header.append(
      createBadge(recommendation.priority),

      createElement("span", "timeline", recommendation.timeline),
    );

    card.append(
      header,

      createElement("h3", "", recommendation.issue),

      createRecommendationField("Audit Evidence", recommendation.evidence),

      createRecommendationField("Recommended Action", recommendation.action),

      createRecommendationField(
        "Business Impact",
        recommendation.businessImpact,
      ),

      createRecommendationField(
        "Estimated Effort",
        recommendation.estimatedEffort,
      ),

      createRecommendationField("Affected URLs", recommendation.affectedUrls),
    );

    container.appendChild(card);
  }
}

function renderReport(report) {
  renderOverview(report);
  renderWarnings(report);
  renderMetrics(report);
  renderFindings(report);
  renderAI(report);

  $("dashboard").classList.remove("hidden");

  $("dashboard").scrollIntoView({
    behavior: "smooth",
    block: "start",
  });
}

auditForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const url = $("websiteUrl").value.trim();

  const includeAI = $("includeAI").checked;

  if (!url) {
    showError("Please enter a website URL.");
    return;
  }

  currentReport = null;

  startLoading();

  try {
    const response = await fetch("/api/audit", {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        url,
        includeAI,
      }),
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Website audit failed");
    }

    renderReport(result.data);

    currentReport = result;
  } catch (error) {
    $("dashboard").classList.add("hidden");

    showError(error.message || "Unable to connect to the audit server.");
  } finally {
    stopLoading();
  }
});

$("downloadButton").addEventListener("click", () => {
  if (!currentReport) {
    return;
  }

  const blob = new Blob([JSON.stringify(currentReport, null, 2)], {
    type: "application/json",
  });

  const downloadUrl = URL.createObjectURL(blob);

  const link = document.createElement("a");

  const hostname = new URL(currentReport.data.website).hostname;

  const safeHostname = hostname.replace(/[^a-zA-Z0-9.-]/g, "_");

  link.href = downloadUrl;

  link.download = `seo-audit-${safeHostname}-${Date.now()}.json`;

  document.body.appendChild(link);

  link.click();

  link.remove();

  setTimeout(() => {
    URL.revokeObjectURL(downloadUrl);
  }, 1000);
});
