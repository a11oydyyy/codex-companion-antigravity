---
name: codex-review
description: >-
  透過本機 OpenAI Codex 執行唯讀程式碼審查。只在當次使用者執行 /codex-review
  或明確指定由 Codex 審查程式碼時使用。
---

# Codex 程式碼審查

讀取 [共同操作規則](../../references/operation.md)，先確認固定工作目錄與當次授權。依 [審查執行模式](../../references/review.md) 選擇 `--wait` 或 `--background`，並用 `run_command` 執行：

```bash
node '<外掛根目錄>/scripts/codex-companion.mjs' review --cwd '<已核對的絕對目錄>' <選項>
```

除固定的 `--cwd` 外，選項白名單為 `--wait`、`--background`、`--base <ref>`、`--scope <auto|working-tree|branch>`。保留使用者指定的 Git 範圍。標準審查使用 Codex 內建 reviewer。若使用者指定焦點或要挑戰設計假設，依其明確的 Codex 審查要求使用對抗式審查。

工作僅包含唯讀審查。依 [結果處理](../../references/results.md) 交付報告後結束。
