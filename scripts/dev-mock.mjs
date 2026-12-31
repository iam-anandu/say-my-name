// Runs the app against a fake Anthropic API, so the whole flow can be tried without a key.
// It always returns the same four options, whatever name you type.
//   npm run dev:mock           normal replies
//   npm run dev:mock -- fail   every request fails
import { spawn } from "node:child_process";
import { createServer } from "node:http";

const fail = process.argv.includes("fail");
const options = [
  { display: "uh-NUN-dhoo", note: "dh is the soft th in 'this'" },
  { display: "uh-NUN-thoo", note: "th as in 'this', not 'thin'" },
  { display: "uh-NUN-doo", note: "hard d as in 'do'" },
  { display: "AH-nun-dhoo", note: "stress on the first part, soft dh" },
];

const server = createServer((request, response) => {
  request.resume();
  request.on("end", () => {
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
                content: [{ type: "text", text: JSON.stringify({ options }) }],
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
  console.log(`Mock mode: suggestions are fake${fail ? " and always fail" : ""}.`);
  const next = spawn(process.execPath, ["node_modules/next/dist/bin/next", "dev"], {
    stdio: "inherit",
    env: {
      ...process.env,
      ANTHROPIC_API_KEY: "mock",
      ANTHROPIC_BASE_URL: `http://127.0.0.1:${server.address().port}`,
    },
  });
  next.on("exit", (code) => process.exit(code ?? 0));
});
