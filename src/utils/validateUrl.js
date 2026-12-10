import dns from "node:dns/promises";
import ipaddr from "ipaddr.js";
import { ApiError } from "./ApiError.js";

const isPublicIP = (address) => {
  try {
    return ipaddr.process(address).range() === "unicast";
  } catch {
    return false;
  }
};

const validateUrl = async (input) => {
  if (typeof input !== "string" || !input.trim()) {
    throw new ApiError(400, "Website URL is required");
  }

  let value = input.trim();

  if (!/^[a-z][a-z\d+.-]*:/i.test(value)) {
    value = `https://${value}`;
  }

  let url;

  try {
    url = new URL(value);
  } catch {
    throw new ApiError(400, "Invalid website URL");
  }

  if (!["http:", "https:"].includes(url.protocol)) {
    throw new ApiError(400, "Only HTTP and HTTPS URLs are supported");
  }

  if (url.username || url.password) {
    throw new ApiError(400, "URLs containing credentials are not allowed");
  }

  if (url.port && !["80", "443"].includes(url.port)) {
    throw new ApiError(400, "Unsupported website port");
  }

  const hostname = url.hostname.replace(/^\[|\]$/g, "");

  let addresses;

  try {
    addresses = await dns.lookup(hostname, { all: true });
  } catch {
    throw new ApiError(400, "Unable to resolve website hostname");
  }

  if (
    addresses.length === 0 ||
    addresses.some(({ address }) => !isPublicIP(address))
  ) {
    throw new ApiError(
      403,
      "Private or restricted network URLs are not allowed",
    );
  }

  return url.href;
};

export { validateUrl, isPublicIP };
