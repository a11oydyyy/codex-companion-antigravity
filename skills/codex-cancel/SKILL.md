---
name: codex-cancel
description: >-
  取消本機 Codex Companion 任務。只在當次使用者執行 /codex-cancel
  或明確要求取消 Codex 任務時使用。
---

# 取消 Codex 任務

先依 [共同操作規則](../../references/operation.md) 確認固定工作目錄及當次授權。沒有可用的 Companion 會話 ID 時，請使用者指定完整 Codex job ID 或採用當次已明確指涉的已知 ID。找不到 ID 時，可提示使用 `/codex-status`。

使用 `run_command`：

```bash
node '<外掛根目錄>/scripts/codex-companion.mjs' cancel --cwd '<已核對的絕對目錄>' -- '<job-id>'
```

使用者選定 ID 時傳入該 ID。已確認命令具備當前會話範圍，且使用者明確要求取消當前會話唯一的執行中任務時，可省略 `--` 和 ID。固定的 `--cwd` 仍須保留。若回報有多項任務，請使用者選擇 ID 再繼續。

依 [結果處理](../../references/results.md) 回報實際取消狀態與錯誤。
