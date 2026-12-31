import "server-only";
import type Anthropic from "@anthropic-ai/sdk";
import type { ClientOptions } from "@anthropic-ai/sdk";
import { ACTIVE_MODEL, MODELS } from "./config";

type Provider = {
  client: Pick<ClientOptions, "apiKey" | "authToken" | "baseURL">;
  model: Anthropic.Model;
  effort: "low" | "medium" | "high";
  /** Extra request fields that only this provider understands. */
  extra?: object;
};

/**
 * Uses Anthropic directly if its key is set and it has the active model, otherwise OpenRouter,
 * which accepts the same requests. With only an Anthropic key the model is always Haiku.
 * Returns null when there is no key at all.
 */
export function getProvider(activeModel: keyof typeof MODELS = ACTIVE_MODEL): Provider | null {
  const active = MODELS[activeModel];
  const anthropicKey = process.env.ANTHROPIC_API_KEY?.trim();
  const openRouterKey = process.env.OPENROUTER_API_KEY?.trim();

  if (anthropicKey && (active.anthropic || !openRouterKey)) {
    const { anthropic, effort } = active.anthropic ? active : MODELS.haiku;
    return { client: { apiKey: anthropicKey }, model: anthropic, effort };
  }
  if (openRouterKey) {
    return {
      client: { authToken: openRouterKey, baseURL: "https://openrouter.ai/api" },
      model: active.openRouter,
      effort: active.effort,
      extra: {
        provider: {
          // Skip hosts that may keep or train on what people type.
          data_collection: "deny",
          // Skip hosts that would ignore the structured output format.
          require_parameters: true,
          // Other hosts are still used if these are down.
          ...(active.hosts && { order: active.hosts }),
        },
      },
    };
  }
  return null;
}
