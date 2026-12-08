// Exercise the installed Codex CLI with a loopback Responses API fixture. No login required.
import assert from "node:assert/strict";
import { execFile, execFileSync } from "node:child_process";
import { once } from "node:events";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { collectReviewContext } from "../scripts/lib/git.mjs";

const root = fs.mkdtempSync(path.join(os.tmpdir(), "companion-"));
const cwd = path.join(root, "O'Reilly 測試 & demo");
const home = path.join(root, "codex-home");
const script = fileURLToPath(new URL("../scripts/codex-companion.mjs", import.meta.url));
const env = { ...process.env, CODEX_HOME: home, PLUGIN_DATA: path.join(root, "data") };
delete env.OPENAI_API_KEY;
delete env.CODEX_API_KEY;
const run = async (...args) => JSON.parse((await promisify(execFile)(process.execPath,
  [script, ...args], { env, cwd: root, timeout: 60000 })).stdout);
const cli = (command, ...args) => run(command, "--cwd", cwd, "--json", ...args);
const prompt = "O'Reilly 測試 & literal --write";
let received = false;
const server = http.createServer(async (req, res) => {
  if (!req.url.endsWith("/responses")) return res.writeHead(404).end();
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const body = Buffer.concat(chunks).toString();
  received ||= body.includes(prompt);
  const item = { type: "message", id: "msg_1", role: "assistant", status: "completed",
    content: [{ type: "output_text", text: "COMPANION_OK", annotations: [] }] };
  res.writeHead(200, { "Content-Type": "text/event-stream" });
  for (const event of [
    { type: "response.created", response: { id: "resp_1", status: "in_progress" } },
    { type: "response.output_item.done", output_index: 0, item },
    { type: "response.completed", response: { id: "resp_1", status: "completed", output: [item] } }
  ]) res.write("event: " + event.type + "\ndata: " + JSON.stringify(event) + "\n\n");
  res.end();
});
try {
  fs.mkdirSync(cwd);
  fs.mkdirSync(home);
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  fs.writeFileSync(path.join(home, "config.toml"), [
    'model = "gpt-5.4"', 'model_provider = "fixture"', '[model_providers.fixture]',
    'name = "Fixture"', 'wire_api = "responses"', 'requires_openai_auth = false',
    'base_url = "http://127.0.0.1:' + server.address().port + '/v1"', ''
  ].join("\n"));
  execFileSync("git", ["init", "-q", "-b", "main"], { cwd });
  fs.writeFileSync(path.join(cwd, "資料 example.txt"), "fixture-content");
  assert.match(collectReviewContext(cwd, { mode: "working-tree" }).content, /fixture-content/);
  await assert.rejects(run("status", "--cwd", "."), /absolute directory/);
  await assert.rejects(cli("status", "--cwd", cwd), /exactly once/);
  if (process.platform === "win32") await assert.rejects(run("status", "--cwd", "\\temp"), /absolute directory/);
  const setup = await cli("setup");
  assert.equal(setup.ready, true, JSON.stringify(setup));
  console.log("Git, paths and app-server setup passed", setup.codex.detail);
  const job = await cli("task", "--background", "--", prompt);
  const status = await cli("status", "--wait", "--timeout-ms", "40000", "--", job.jobId);
  assert.equal(status.job.status, "completed", JSON.stringify(status.job));
  assert.equal(status.job.write, false);
  assert.equal(received, true);
  assert.match(JSON.stringify(await cli("result", "--", job.jobId)), /COMPANION_OK/);
  console.log("Read-only background task, literal arguments, status and result passed");
} finally {
  server.close();
  server.closeAllConnections();
  fs.rmSync(root, { recursive: true, force: true, maxRetries: 6, retryDelay: 300 });
}
