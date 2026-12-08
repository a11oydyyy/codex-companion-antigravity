// Redact common credential formats before diagnostics enter AGY or job logs.
export function redactDiagnostics(value) {
  return String(value)
    .replace(/-----BEGIN ([A-Z ]*PRIVATE KEY)-----[\s\S]*?(?:-----END \1-----|$)/g, "[REDACTED PRIVATE KEY]")
    .replace(/(\bBearer\s+)[^\s"',;]+/gi, "$1[REDACTED]")
    .replace(/\b(?:sk-[\w-]{12,}|gh[pousr]_[\w]{12,}|github_pat_[\w]{12,})\b/g, "[REDACTED]")
    .replace(/((?:["']?)(?:api[_-]?key|access[_-]?token|refresh[_-]?token|password|client[_-]?secret)(?:["']?)\s*[:=]\s*["']?)[^\s"',;}]+/gi, "$1[REDACTED]");
}
