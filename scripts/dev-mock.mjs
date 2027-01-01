// Runs the app against a fake Anthropic API, so the whole flow can be tried without a key.
// It always returns the same six options for "Anandu", whatever name you type.
// Fill in any language to also see the Malayalam script.
//   npm run dev:mock           normal replies
//   npm run dev:mock -- fail   every request fails
import { spawn } from "node:child_process";
import { createServer } from "node:http";

const fail = process.argv.includes("fail");
const option = (ipa, hindi, malayalam, respelling, note) => ({
  ipa,
  nativeScript: { text: hindi, lang: "hi-IN" },
  altScript: { text: malayalam, lang: "ml-IN" },
  respelling,
  note,
});
const options = [
  option("/əˈnʌnðuː/", "अनन्दु", "അനന്ദു", "a-none-dhoo", "the last part starts like the th in 'this'; stress the middle part"),
  option("/əˈnʌnɖuː/", "अनण्डु", "അനണ്ഡു", "a-none-doo", "hard d as in 'do'; stress the middle part"),
  option("/ˈɑːnənðuː/", "आनन्दु", "ആനന്ദു", "aa-nun-dhoo", "starts with a long a as in 'father'; stress the first part"),
  option("/əˈnʌnθuː/", "अनन्थु", "അനന്ഥു", "a-none-thoo", "the last part starts like the th in 'think'; stress the middle part"),
  option("/əˈnɑːnðuː/", "अनान्दु", "അനാന്ദു", "a-naan-dhoo", "long middle vowel as in 'father'; stress the middle part"),
  option("/əˈneːnðuː/", "अनेन्दु", "അനേന്ദു", "a-nane-dhoo", "the middle part sounds like 'nane' in 'inane'; stress it"),
];

const server = createServer((request, response) => {
  let body = "";
  request.on("data", (chunk) => (body += chunk));
  request.on("end", () => {
    // Like the real thing, add the second script only when a language was given.
    const { name, language } = JSON.parse(JSON.parse(body).messages[0].content);
    const isSample = name.trim().toLowerCase() === "anandu";
    const reply = options.map((o) => ({
      ...o,
      altScript: language ? o.altScript : null,
      note: isSample ? o.note : "SAMPLE DATA for Anandu, not your name. Use npm run dev for real suggestions",
    }));
    setTimeout(() => {
      response.writeHead(fail ? 400 : 200, { "Content-Type": "application/json" });
      response.end(
        JSON.stringify(
          fail
            ? { type: "error", error: { type: "invalid_request_error", message: "mock failure" } }
            : {
                id: "msg_mock",
                type: "message",
                role: "assistant",
                model: "mock",
                content: [{ type: "text", text: JSON.stringify({ options: reply }) }],
                stop_reason: "end_turn",
                stop_sequence: null,
                usage: { input_tokens: 0, output_tokens: 0 },
              },
        ),
      );
    }, 1200);
  });
});

server.listen(0, "127.0.0.1", () => {
  console.log(`MOCK MODE: every name shows sample data for "Anandu"${fail ? ", and requests fail" : ""}.`);
  console.log("For real suggestions, stop this and run: npm run dev");
  const next = spawn(process.execPath, ["node_modules/next/dist/bin/next", "dev"], {
    stdio: "inherit",
    env: {
      ...process.env,
      ANTHROPIC_API_KEY: "mock",
      // Blank, so a real key in .env.local is never used here.
      OPENROUTER_API_KEY: "",
      ANTHROPIC_BASE_URL: `http://127.0.0.1:${server.address().port}`,
    },
  });
  next.on("exit", (code) => process.exit(code ?? 0));
});
