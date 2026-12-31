import type { PronounceOption } from "./schema";

export type Option = PronounceOption;

/** A little longer than the server allows itself. */
const TIMEOUT_MS = 48_000;

/** Throws on any failure. The caller falls back to letting people type their own respelling. */
export async function fetchOptions(
  input: { name: string; language: string; hint: string },
  controller: AbortController,
): Promise<Option[]> {
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch("/api/pronounce", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(response.status === 429 ? "busy" : "unavailable");
    const data: { options?: Option[] } = await response.json();
    if (!data.options?.length) throw new Error("unavailable");
    return data.options;
  } finally {
    clearTimeout(timer);
  }
}
