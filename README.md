# Say My Name

A small web app that helps AI voice assistants say your name. Type a name, listen to up
to six pronunciations, pick one, and copy a prompt for ChatGPT, Gemini, Claude or another assistant.

The main method is native script: the prompt asks the assistant to say `अनन्दु` rather than guess
from English letters. In early testing with one name in one voice app this was more reliable than
an English respelling, though the voice may switch accent for that word. Every option also has a
respelling such as `a-none-dhoo` as a backup, and it is the main version for names from languages
written in Latin letters. IPA goes in the prompt as a guide. Results depend on the assistant.

Next.js (App Router), TypeScript, Tailwind CSS. No database and no accounts.

## To do before sharing

- [x] Add `OPENROUTER_API_KEY` to `.env.local` and check that real suggestions work
- [ ] Test real names with the key, Indian and non-Indian, and check the scripts and IPA
- [ ] Check the Malayalam sample spellings in `scripts/dev-mock.mjs`
- [x] Merge `v3-native-script` into `main` and tag it `v3.0.0`
- [ ] Replace the `example.com` footer link (`AUTHOR_URL` in `src/lib/config.ts`)
- [ ] Set a monthly spending limit with the API provider
- [ ] Import the repo in Vercel and add the key ([steps](#deploy-to-vercel))
- [ ] Add the [rate limit](#rate-limiting)
- [ ] Open the live link inside Instagram on a phone, and check sound and copying
- [ ] Optional: add a licence, so others know whether they can reuse the code

## Run it locally

Needs Node 22 or newer.

```bash
npm install
npm run dev:mock           # no API key needed; always shows the same six samples for "Anandu"
npm run dev:mock -- fail   # shows what people see when the API is down
```

For real suggestions, copy `.env.example` to `.env.local`, add your key, and run **`npm run dev`**
(not `dev:mock`, which ignores your key).

To try it on your phone, run `npm run build` and `npm start`, then open the "Network" address on
the same Wi-Fi.

| Check | Command |
| --- | --- |
| Tests (the API is mocked) | `npm test` |
| Lint | `npm run lint` |
| Types | `npm run typecheck` |
| Production build | `npm run build` |

## Environment variables

| Name | Needed | Purpose |
| --- | --- | --- |
| `OPENROUTER_API_KEY` | One of these two | An [OpenRouter](https://openrouter.ai/settings/keys) key. Used only on the server. |
| `ANTHROPIC_API_KEY` | One of these two | An Anthropic key. Used only on the server, and preferred if both are set. |
| `NEXT_PUBLIC_SITE_URL` | No | Public address for the preview image, e.g. `https://example.com`. On Vercel it falls back to the production domain. |

Without an API key the app still works, but people type their own spelling.

## Change things

- App name, description, footer link: `src/lib/config.ts`
- AI model: change `ACTIVE_MODEL` in `src/lib/config.ts` to `"luna"` (GPT-6 Luna, OpenRouter key only)
  or `"haiku"` (Claude Haiku 5.5, either key)
- All colours, including the favicon and preview image: `src/lib/theme.ts`. `npm test` fails if a
  combination is too hard to read.
- Wording of the copied prompt: `src/lib/prompt.ts`
- Scripts and the language each one is read in: `src/lib/scripts.ts`
- Which AI provider is used: `src/lib/provider.ts`
- Instructions to the model: `src/lib/pronounce.ts`

## Deploy to Vercel

1. Push the project to a Git repository and import it in Vercel. The defaults work.
2. In Settings, Environment Variables, add `OPENROUTER_API_KEY` (or `ANTHROPIC_API_KEY`).
3. Deploy, then add the rate limit below **before sharing the link**.

## Rate limiting

The app has no limit of its own, because in-memory counters do not work on serverless. Use Vercel
Firewall, which offers rate limiting on all plans ([docs](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting)):

1. Open the project in Vercel, then **Firewall**, **Configure**, **+ New Rule**.
2. If **Request Path** **Equals** `/api/pronounce`.
3. Then **Rate Limit**, fixed window, 60 seconds, 20 requests, key: IP address, action 429.
4. **Save Rule**, **Review Changes**, **Publish**.

Mobile networks often put many people behind one IP address, so a much lower limit could block
real visitors. Vercel counts per region, and determined people can change IP address, so also set
a monthly spend limit with your API provider. When the limit is hit, the app says so and offers
the type-it-yourself path.

## Privacy

- The app does not store names, log them, put them in URLs or use analytics. Error logs contain
  only a short reason such as `timeout`.
- The name, language and hint are sent to the AI provider, which has its own retention policy. With
  OpenRouter they pass through OpenRouter too, and the app asks it to use only hosts that do not
  collect user data. Keep prompt logging off in your OpenRouter privacy settings.

## Licences

The fonts in `src/assets` (Anybody) are under the SIL Open Font License, see `src/assets/OFL.txt`.
