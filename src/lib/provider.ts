import "server-only";
import type Anthropic from "@anthropic-ai/sdk";
import type { ClientOptions } from "@anthropic-ai/sdk";
import { MODEL, OPENROUTER_MODEL } from "./config";

type Provider = {
  client: Pick<ClientOptions, "apiKey" | "authToken" | "baseURL">;
  model: Anthropic.Model;
  /** Extra request fields that only this provider understands. */
  extra?: object;
};

/**
 * Uses Anthropic directly if its key is set, otherwise OpenRouter, which accepts the same
 * requests. Returns null when there is no key at all.
 */
export function getProvider(): Provider | null {
  const anthropicKey = process.env.ANTHROPIC_API_KEY?.trim();
  if (anthropicKey) return { client: { apiKey: anthropicKey }, model: MODEL };

  const openRouterKey = process.env.OPENROUTER_API_KEY?.trim();
  if (openRouterKey) {
    return {
      client: { authToken: openRouterKey, baseURL: "https://openrouter.ai/api" },
      model: OPENROUTER_MODEL,
      extra: {
        provider: {
          // Skip hosts that may keep or train on what people type.
          data_collection: "deny",
          // Skip hosts that would ignore the structured output format.
          require_parameters: true,
        },
      },
    };
  }
  return null;
}
