// Runs the app against a fake Anthropic API, so the whole flow can be tried without a key.
// It always returns the same four options, whatever name you type.
//   npm run dev:mock           normal replies
//   npm run dev:mock -- fail   every request fails
import { spawn } from "node:child_process";
import { createServer } from "node:http";

const fail = process.argv.includes("fail");
const options = [
  { wordBased: "a-none-dhoo", syllableBased: "uh-nun-dhoo", note: "dh is the th in 'this'; stress the middle part", stress: 2 },
  { wordBased: "a-none-do", syllableBased: "uh-nun-doo", note: "hard d as in 'do'; stress the middle part", stress: 2 },
  { wordBased: "a-none-dhoo", syllableBased: "uh-nun-dhoo", note: "dh is the th in 'this'; stress the first part", stress: 1 },
  { wordBased: "ah-nun-dhoo", syllableBased: "aa-nun-dhoo", note: "long a as in 'father'; dh is the th in 'this'", stress: 1 },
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
