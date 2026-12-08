// Modified for Codex Companion for Antigravity. See NOTICE for port details.
import { createHash, randomUUID } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { redactDiagnostics } from "./diagnostics.mjs";
import { resolveWorkspaceRoot } from "./workspace.mjs";

const STATE_VERSION = 1;
const PLUGIN_DATA_ENV = "PLUGIN_DATA";
const FALLBACK_STATE_ROOT_DIR = path.join(os.homedir(), ".gemini", "antigravity", "codex-companion", "state");
const STATE_FILE_NAME = "state.json";
const JOBS_DIR_NAME = "jobs";
const MAX_JOBS = 50;

function nowIso() {
  return new Date().toISOString();
}

function defaultState() {
  return {
    version: STATE_VERSION,
    config: {
      stopReviewGate: false
    },
    jobs: []
  };
}

export function resolveStateDir(cwd) {
  const workspaceRoot = resolveWorkspaceRoot(cwd);
  let canonicalWorkspaceRoot = workspaceRoot;
  try {
    canonicalWorkspaceRoot = fs.realpathSync.native(workspaceRoot);
  } catch {
    canonicalWorkspaceRoot = workspaceRoot;
  }

  const slugSource = path.basename(workspaceRoot) || "workspace";
  const slug = slugSource.replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^-+|-+$/g, "") || "workspace";
  const hash = createHash("sha256").update(canonicalWorkspaceRoot).digest("hex").slice(0, 16);
  const pluginDataDir = process.env[PLUGIN_DATA_ENV];
  if (pluginDataDir && !path.isAbsolute(pluginDataDir)) throw new Error("PLUGIN_DATA must be an absolute directory.");
  const stateRoot = pluginDataDir ? path.join(pluginDataDir, "state") : FALLBACK_STATE_ROOT_DIR;
  return path.join(stateRoot, `${slug}-${hash}`);
}

export function resolveStateFile(cwd) {
  return path.join(resolveStateDir(cwd), STATE_FILE_NAME);
}

export function resolveJobsDir(cwd) {
  return path.join(resolveStateDir(cwd), JOBS_DIR_NAME);
}

export function ensureStateDir(cwd) {
  fs.mkdirSync(resolveJobsDir(cwd), { recursive: true, mode: 0o700 });
}

export function loadState(cwd) {
  const stateFile = resolveStateFile(cwd);
  if (!fs.existsSync(stateFile)) {
    return defaultState();
  }

  try {
    const parsed = JSON.parse(fs.readFileSync(stateFile, "utf8"));
    return {
      ...defaultState(),
      ...parsed,
      config: {
        ...defaultState().config,
        ...(parsed.config ?? {})
      },
      jobs: Array.isArray(parsed.jobs) ? parsed.jobs : []
    };
  } catch {
    return defaultState();
  }
}

function writePrivateJson(file, value) {
  const tmp = file + "." + randomUUID();
  try {
    fs.writeFileSync(tmp, JSON.stringify(value), { mode: 0o600, flag: "wx" });
    fs.renameSync(tmp, file);
  } finally {
    fs.rmSync(tmp, { force: true });
  }
}

export function generateJobId(prefix = "job") {
  const random = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${random}`;
}

function jobIndexDir(cwd) {
  return path.join(resolveStateDir(cwd), "index");
}

function readIndex(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter(name => name.endsWith(".json")).flatMap(name => {
    try {
      return [readJobFile(path.join(dir, name))];
    } catch (error) {
      if (error.code === "ENOENT") return [];
      throw error;
    }
  });
}

export function upsertJob(cwd, patch) {
  const dir = jobIndexDir(cwd);
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  const file = path.join(dir, safeJobId(patch.id) + ".json");
  const previous = fs.existsSync(file) ? readJobFile(file) : {};
  const { request, rendered, result, ...metadata } = patch;
  if (metadata.summary) metadata.summary = redactDiagnostics(metadata.summary);
  if (metadata.errorMessage) metadata.errorMessage = redactDiagnostics(metadata.errorMessage);
  writePrivateJson(file, { ...previous, ...metadata, updatedAt: nowIso() });
  if (!["completed", "failed", "cancelled"].includes(patch.status)) return;
  const finished = readIndex(dir).filter(job => ["completed", "failed", "cancelled"].includes(job.status));
  finished.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  for (const old of finished.slice(MAX_JOBS)) {
    const id = safeJobId(old.id);
    for (const suffix of [".json", ".log", ".cancel"]) {
      fs.rmSync(path.join(resolveJobsDir(cwd), id + suffix), { force: true });
    }
    fs.rmSync(path.join(dir, id + ".json"), { force: true });
  }
}

export function listJobs(cwd) {
  const jobs = new Map(loadState(cwd).jobs.map(job => [job.id, job]));
  for (const job of readIndex(jobIndexDir(cwd))) jobs.set(job.id, job);
  return [...jobs.values()].map(job => {
    if (job.status !== "running" || !Number.isSafeInteger(job.pid) || job.pid <= 0) return job;
    try {
      process.kill(job.pid, 0); // Probe only. Never send a signal to a stored PID.
      return job;
    } catch (error) {
      if (error.code !== "ESRCH") return job;
    }
    // A worker can finish between the index read and the probe. Prefer its final record.
    const index = path.join(jobIndexDir(cwd), safeJobId(job.id) + ".json");
    try {
      const latest = readJobFile(index);
      if (latest.status !== "running" || latest.pid !== job.pid) return latest;
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
    const message = "Worker exited before recording a result. Check the workspace before retrying.";
    return { ...job, status: "failed", phase: "interrupted", errorMessage: message, summary: message, pid: null };
  });
}

function safeJobId(id) {
  if (typeof id !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)+$/.test(id)) throw new Error("Invalid Codex job ID.");
  return id;
}

export function cancelRequestFile(cwd, id) {
  return path.join(resolveJobsDir(cwd), safeJobId(id) + ".cancel");
}

export function getConfig() {
  return { stopReviewGate: false };
}

export function writeJobFile(cwd, jobId, payload) {
  ensureStateDir(cwd);
  const jobFile = resolveJobFile(cwd, jobId);
  const stored = { ...payload };
  for (const key of ["summary", "errorMessage", "rendered"]) {
    if (typeof stored[key] === "string") stored[key] = redactDiagnostics(stored[key]);
  }
  if (stored.result) {
    stored.result = JSON.parse(JSON.stringify(stored.result, (key, value) =>
      typeof value === "string" ? redactDiagnostics(value) : value));
  }
  writePrivateJson(jobFile, stored);
  return jobFile;
}

export function readJobFile(jobFile) {
  return JSON.parse(fs.readFileSync(jobFile, "utf8"));
}

export function resolveJobLogFile(cwd, jobId) {
  ensureStateDir(cwd);
  return path.join(resolveJobsDir(cwd), `${safeJobId(jobId)}.log`);
}

export function resolveJobFile(cwd, jobId) {
  ensureStateDir(cwd);
  return path.join(resolveJobsDir(cwd), `${safeJobId(jobId)}.json`);
}
