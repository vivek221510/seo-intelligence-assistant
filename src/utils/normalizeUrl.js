const trackingParameters = new Set(["fbclid", "gclid", "msclkid", "dclid"]);

const normalizeUrl = (input, baseUrl) => {
  try {
    const url = new URL(input, baseUrl);

    if (!["http:", "https:"].includes(url.protocol)) {
      return null;
    }

    if (url.username || url.password) {
      return null;
    }

    url.hash = "";

    for (const key of [...url.searchParams.keys()]) {
      const parameter = key.toLowerCase();

      if (parameter.startsWith("utm_") || trackingParameters.has(parameter)) {
        url.searchParams.delete(key);
      }
    }

    return url.href;
  } catch {
    return null;
  }
};

export { normalizeUrl };
