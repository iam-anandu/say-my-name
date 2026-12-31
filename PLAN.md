# Say My Name: build plan

## Decisions
- **Footer link:** placeholder for now, set in `src/lib/config.ts` (`AUTHOR_URL`).
- **Look:** cream, ink and tomato red. Every colour is in `src/lib/theme.ts`, so the scheme is easy to change.
- **API key:** built and tested with a mocked API. Still open: whether to switch to an OpenRouter key.

## Build
- **Stack:** Next.js 16, TypeScript, Tailwind 4, Zod, the official Anthropic SDK and Vitest. The folder is empty, so this is a fresh project.
- **Page:** one page with three steps (name, pick, copy) and no names in URLs. "Type it myself" is always available.
- **API route:** Haiku 5.5 with structured output at low effort, a short timeout and a token cap. Haiku 5.5 thinks by default and that counts toward the cap, so the cap leaves room for it.
- **Checks on the reply:** exactly 4 options, no duplicates, no IPA. Anything else counts as a failure and opens the type-it-yourself path.
- **Prompt builder:** plain code using your template. Editing the respelling clears the note.
- **Audio, copy, share:** feature-detected, each with a fallback for Instagram's browser. If speech is present but never starts, show "Open in your browser to hear it".
- **Privacy:** no analytics, and names never appear in logs, including error logs.
- **Rate limit:** Vercel Firewall, one per-IP rule on `/api/pronounce`. [Vercel's docs](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting) allow one such rule on the free plan, so no extra service is needed. You add it in the dashboard; the README gives the steps.

## Files
- `src/app/`: page, layout, styles, favicon, share image and `api/pronounce/route.ts`
- `src/components/`: `NameApp` (the flow), `NameStep`, `PickStep`, `PromptStep`, `Respelling`, `ui`
- `src/lib/`: config, theme, schema, prompt, API call, speech, voices, copy and share
- `scripts/dev-mock.mjs`: runs the app without a key
- `tests/`, `README.md`, `.env.example`

## Verify
- Tests for the prompt builder, input validation and API failures, then lint, type check and a production build.
- Full flow in a real browser at 360px, including runs with speech, clipboard and the API each switched off.
- Not covered by me: Instagram's actual in-app browser. That needs your phone once there is a public link.

## Finish
- You test locally with `npm run dev`. No git push or deploy until you confirm, and I end with your manual to-do list.
