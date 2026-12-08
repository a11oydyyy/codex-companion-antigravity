---
name: codex-rescue
description: >-
  由本機 OpenAI Codex 調查、修復或續接指定任務。只在當次使用者執行 /codex-rescue
  或明確指定由 Codex 執行該項任務時使用。
---

# Codex 任務委派

讀取 [共同操作規則](../../references/operation.md)，在任何命令或委派前核對固定工作目錄與當次授權。若缺少具體任務，先詢問使用者要交給 Codex 做什麼。

- 預設唯讀。只有當次使用者明確授權 Codex 修改指定範圍，才設定 `--write`。調查、分析、建議或審查以唯讀處理。
- 預設前景等待。使用者明確要求背景時才設定 `--background`。`--wait` 是前景選擇，不傳給 `task`。
- 預設開新 Codex 執行緒。`--fresh` 明確開新執行緒。指定模型才傳 `--model <model|spark>`，`spark` 對應 `gpt-5.3-codex-spark`。指定推論強度才傳 `--effort <none|minimal|low|medium|high|xhigh>`。
- 使用者明確要求續接時傳 `--resume-job <job-id>`。須取得使用者指定或確認的完整 Codex job ID，並在同一獲准工作目錄操作。續接只轉達本次指示，並重新確認本次的寫入授權。

若使用者要求續接卻未提供 ID，可在已核對目錄執行：

```bash
node '<外掛根目錄>/scripts/codex-companion.mjs' task-resume-candidate --cwd '<已核對的絕對目錄>' --json
```

只有 `sessionId` 非空且 `available: true` 時，才可請使用者選擇該候選 ID 或開新執行緒。無可用會話 ID、沒有可續接候選或指涉不明時，請使用者提供完整 Codex job ID，可提示透過 `/codex-status` 查找。勿自動選擇同工作目錄的最近任務，也勿改為開新執行緒。

如需整理轉送給 Codex 的任務，可參考 [內部提示詞指引](../../references/gpt-5-4-prompting/README.md)，保留使用者當次的任務、範圍與權限。透過 `invoke_subagent` 呼叫 `TypeName: "codex-rescue"`，從本技能的安裝位置解析出外掛內 `scripts/codex-companion.mjs` 的絕對路徑，連同使用者當次明確的 Codex 指示、已核對的固定絕對工作目錄（供子代理填入唯一的 `--cwd`）、授權範圍、唯讀或寫入模式、執行模式及已確認的參數。由子代理執行 Companion，遇到啟動權限錯誤時依共同操作規則處理。前景模式使用 AGY 的等待或子代理管理工具取得子代理的最終結果，不能把派送成功或等待中的訊息當成完成。依 [共同操作規則](../../references/operation.md#辨認背景任務) 和 [結果處理](../../references/results.md) 回報實際狀態及輸出。
