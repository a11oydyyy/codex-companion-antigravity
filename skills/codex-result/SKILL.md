---
name: codex-result
description: >-
  讀取已完成的本機 Codex Companion 任務結果。只在當次使用者執行 /codex-result
  或明確要求查看 Codex 結果時使用。
---

# Codex 任務結果

先依 [共同操作規則](../../references/operation.md) 確認固定工作目錄及當次授權。沒有可用的 Companion 會話 ID 時，請使用者指定完整 Codex job ID 或採用當次已明確指涉的已知 ID。找不到 ID 時，可提示使用 `/codex-status`。

使用 `run_command`：

```bash
node '<外掛根目錄>/scripts/codex-companion.mjs' result --cwd '<已核對的絕對目錄>' -- '<job-id>'
```

使用者選定 ID 時傳入該 ID。已確認命令具備當前會話範圍，且使用者明確要求查看當前會話最近結果時，可省略 `--` 和 ID。固定的 `--cwd` 仍須保留。

依 [結果處理](../../references/results.md) 保留 Codex 的輸出與證據邊界。若結果為審查，交付後結束審查。
