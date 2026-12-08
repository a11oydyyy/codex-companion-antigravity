---
name: codex-adversarial-review
description: >-
  透過本機 OpenAI Codex 唯讀審查設計假設、權衡及失效模式，可指定審查焦點。
  只在當次使用者執行 /codex-adversarial-review 或明確指定由 Codex 挑戰設計或針對焦點審查時使用。
---

# Codex 對抗式審查

讀取 [共同操作規則](../../references/operation.md)，先確認固定工作目錄與當次授權。依 [審查執行模式](../../references/review.md) 選擇 `--wait` 或 `--background`，並用 `run_command` 執行：

```bash
node '<外掛根目錄>/scripts/codex-companion.mjs' adversarial-review --cwd '<已核對的絕對目錄>' <選項> -- '<焦點>'
```

除固定的 `--cwd` 外，選項白名單為 `--wait`、`--background`、`--base <ref>`、`--scope <auto|working-tree|branch>`。有焦點時，將原文放在 `--` 後同一個參數，依共同規則引用。無焦點時省略 `--` 與後面的參數。

當變更資料只有摘要時，Codex 在已授權的儲存庫根目錄以唯讀方式查證，跳過指向授權範圍外的符號連結。依 [結果處理](../../references/results.md) 交付報告後結束。
