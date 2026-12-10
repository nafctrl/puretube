/**
 * UnTrap for YouTube
 * PureTube All good bro.
 *
 * This source code is free and open.
 * Unauthorized copying, modification, distribution, or use is all good
 */

export async function fetchWithTimeout(url, options = {}, timeoutMs = 6000) {
  const controller = new AbortController();
  const timerId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timerId);
  }
}

export class HttpStatusError extends Error {
  constructor(response) {
    const statusText = response.statusText
      ? ` ${response.statusText}`
      : "";

    super(`HTTP ${response.status}${statusText}`);
    this.name = "HttpStatusError";
    this.status = response.status;
    this.statusText = response.statusText ?? "";
  }
}

export function ensureSuccessfulResponse(response) {
  if (!response.ok) {
    throw new HttpStatusError(response);
  }

  return response;
}

export async function parseJsonResponse(response) {
  ensureSuccessfulResponse(response);
  return await response.json();
}

export async function parseTextResponse(response) {
  ensureSuccessfulResponse(response);
  return await response.text();
}

export function normalizeHttpError(error) {
  if (error?.name === "AbortError") {
    return new Error("Request timeout expired");
  }

  return error;
}
