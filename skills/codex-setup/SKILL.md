---
name: codex-setup
description: >-
  檢查本機 Codex CLI、Node.js 與登入狀態。只在當次使用者執行 /codex-setup
  或明確要求檢查本機 Codex Companion 的環境或登入時使用。
---

# Codex 環境檢查

讀取 [共同操作規則](../../references/operation.md)。使用 `run_command` 指定插件目錄：

```bash
node '<外掛根目錄>/scripts/codex-companion.mjs' setup --cwd '<外掛根目錄>' --json
```

`--cwd` 與 `--json` 為固定選項。檢查 Node、Codex CLI 及登入狀態。需要安裝且 npm 可用時，先取得使用者同意，然後請使用者在自己的終端機執行 `npm install -g @openai/codex` 並重跑環境檢查。已安裝但未登入時，提示使用者在自己的終端機執行 `codex login`。瀏覽器登入受阻時可提示 `codex login --device-auth`。

依 [結果處理](../../references/results.md) 回報最終狀態與必要的下一步。
