import { describe, test, expect } from "@jest/globals";

import { validateUrl, isPublicIP } from "../src/utils/validateUrl.js";

import { normalizeUrl } from "../src/utils/normalizeUrl.js";

describe("URL Validation", () => {
  test("Empty URL should be rejected", async () => {
    await expect(validateUrl("")).rejects.toMatchObject({
      statusCode: 400,
    });
  });

  test("Unsupported protocol should be rejected", async () => {
    await expect(validateUrl("ftp://example.com")).rejects.toMatchObject({
      statusCode: 400,
    });
  });

  test("URLs containing credentials should be rejected", async () => {
    await expect(
      validateUrl("https://user:password@example.com"),
    ).rejects.toMatchObject({
      statusCode: 400,
    });
  });

  test("Loopback IP should not be public", () => {
    expect(isPublicIP("127.0.0.1")).toBe(false);
  });

  test("Private network IP should not be public", () => {
    expect(isPublicIP("192.168.1.1")).toBe(false);
  });

  test("IPv6 loopback should not be public", () => {
    expect(isPublicIP("::1")).toBe(false);
  });

  test("Public IP should be accepted", () => {
    expect(isPublicIP("8.8.8.8")).toBe(true);
  });

  test("Invalid IP should be rejected", () => {
    expect(isPublicIP("invalid-ip")).toBe(false);
  });
});

describe("URL Normalization", () => {
  test("URL fragments should be removed", () => {
    const result = normalizeUrl("https://example.com/products#features");

    expect(result).toBe("https://example.com/products");
  });

  test("Marketing tracking parameters should be removed", () => {
    const result = normalizeUrl(
      "https://example.com/?utm_source=google&fbclid=123",
    );

    expect(result).toBe("https://example.com/");
  });

  test("Functional query parameters should be preserved", () => {
    const result = normalizeUrl(
      "https://example.com/products?id=25&utm_source=google",
    );

    expect(result).toBe("https://example.com/products?id=25");
  });

  test("Relative URLs should be resolved correctly", () => {
    const result = normalizeUrl("/pricing", "https://example.com/products");

    expect(result).toBe("https://example.com/pricing");
  });

  test("Non-HTTP links should be ignored", () => {
    const result = normalizeUrl("mailto:test@example.com");

    expect(result).toBeNull();
  });
});
