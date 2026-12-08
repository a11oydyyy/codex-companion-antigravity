---
name: codex-status
description: >-
  查看本機 Codex Companion 任務狀態。只在當次使用者執行 /codex-status
  或明確詢問 Codex 任務進度時使用。
---

# Codex 任務狀態

先依 [共同操作規則](../../references/operation.md) 確認固定工作目錄及當次授權。使用 `run_command`：

```bash
node '<外掛根目錄>/scripts/codex-companion.mjs' status --cwd '<已核對的絕對目錄>' <選項> -- '<job-id>'
```

除固定的 `--cwd` 外，選項白名單為 `--all`、`--wait`、`--timeout-ms <ms>`。逾時值應為正整數。`--wait` 需要完整 Codex job ID，並由使用者明確要求等待時使用。使用者要求列出其授權工作目錄的任務時，省略 `--` 和 ID。`--all` 增加近期任務顯示數量，使用者明確要求時才傳入。沒有可用會話 ID 時，清單列的是該工作目錄的紀錄，故只有當次授權涵蓋該清單時才查詢。

清單用精簡表格呈現，保留 job ID、類型、狀態、階段、經過時間、摘要和適用的後續指令。指定 ID 時保留詳細狀態。所有輸出依 [結果處理](../../references/results.md) 檢查。
