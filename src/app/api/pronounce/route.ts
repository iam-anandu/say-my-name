import { getPronunciations, PronounceError } from "@/lib/pronounce";
import { getProvider } from "@/lib/provider";
import { requestSchema } from "@/lib/schema";

export const maxDuration = 30;

const MAX_BODY_CHARS = 4_000;

const reply = (body: object, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  // Stops other websites from spending this app's API credit through their visitors' browsers.
  if (request.headers.get("sec-fetch-site") === "cross-site") {
    return reply({ error: "forbidden" }, 403);
  }
  if (Number(request.headers.get("content-length")) > MAX_BODY_CHARS * 4) {
    return reply({ error: "too_large" }, 413);
  }

  let body: unknown;
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY_CHARS) return reply({ error: "too_large" }, 413);
    body = JSON.parse(raw);
  } catch {
    return reply({ error: "invalid_request" }, 400);
  }

  const input = requestSchema.safeParse(body);
  if (!input.success) return reply({ error: "invalid_request" }, 400);

  if (!getProvider()) {
    console.error("pronounce: set OPENROUTER_API_KEY or ANTHROPIC_API_KEY");
    return reply({ error: "unavailable" }, 503);
  }

  try {
    return reply(await getPronunciations(input.data));
  } catch (error) {
    // Log the reason only. Names and model replies must never reach the logs.
    console.error("pronounce:", error instanceof PronounceError ? error.message : "unknown");
    return reply({ error: "unavailable" }, 502);
  }
}
