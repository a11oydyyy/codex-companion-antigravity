# Codex Companion for Antigravity

在 Antigravity 聊天裡使用本機 Codex CLI 執行程式碼審查、挑戰設計假設，或委派一項工作。預設唯讀。這是社群維護的獨立移植版，源自 [OpenAI Codex plugin for Claude Code v1.0.6](https://github.com/openai/codex-plugin-cc/tree/v1.0.6)，沿用 [Apache-2.0](LICENSE) 授權。修改說明見 [NOTICE](NOTICE)。

## 安裝

先安裝 [Antigravity CLI](https://antigravity.google/docs/ide-getting-started/)、Git、Node.js 24 或更新版本，以及 [Codex CLI](https://developers.openai.com/codex/cli/)。Windows 請使用 PowerShell 7.3 以上、Git for Windows 和原生 Windows 版 Node.js，將這些工具加入 PATH。請在同一個作業系統環境內執行所有命令。

若尚未安裝 Codex，可用 `npm install -g @openai/codex`，再執行 `codex login` 登入自己的帳號。也可使用 PATH 上的官方執行檔。若已有名為 `codex` 的 AGY 外掛，請先備份或移走舊版。

下載本專案的 [ZIP](https://github.com/a11oydyyy/codex-companion-antigravity/archive/refs/heads/main.zip)，解壓縮後在包含 `plugin.json` 的目錄開啟終端機，執行以下命令。

```sh
agy plugin validate . --strict
agy plugin install .
agy plugin list
```

確認 `codex` 已啟用且列出 7 個技能和 1 個代理。重新開啟 AGY 聊天，在可供測試的工作目錄中依序試用下列指令。

```text
/codex-setup
/codex-rescue 請唯讀列出這個專案的測試指令，附上來源檔名。
```

若 AGY 限制終端機存取 Codex 的登入或狀態目錄，可能出現 `Operation not permitted`。核對 AGY 顯示的外掛腳本、工作目錄和參數後，可允許該次命令執行。若仍失敗，請保留錯誤和 job ID，確認終端機中的 `codex --version` 與 `codex login status`。請勿分享登入檔或完整任務日誌。

## 操作入口

| 指令 | 用途 |
| --- | --- |
| `/codex-setup` | 檢查 Node.js、Codex CLI 與登入狀態。 |
| `/codex-review` | 唯讀審查未提交變更或分支 diff。 |
| `/codex-adversarial-review` | 唯讀審查設計假設、取捨與失效模式，可指定焦點。 |
| `/codex-rescue` | 將調查、修復或續接交給 Codex，預設唯讀及前景執行。明確授權修改時才使用寫入模式。 |
| `/codex-status [job-id]` | 查看授權工作目錄的任務或指定任務狀態。 |
| `/codex-result <job-id>` | 讀取指定任務結果。 |
| `/codex-cancel <job-id>` | 取消指定的進行中任務。 |

只有當次使用者輸入對應的 slash 指令，或明確點名由 Codex 執行對應操作，技能及 `codex-rescue` 子代理才執行。這項要求由 Agent 行為規則約束。存取受保護公司資料前，須核對當次操作和工作目錄已獲授權。原版 Claude 工作階段移轉及自動 Stop Review Gate 的 Hook、技能與 CLI 入口在本版停用。

## 任務追蹤與本機狀態

- 審查及委派支援背景佇列。Companion 確認入列後會提供 Codex job ID。AGY 若將啟動命令轉為非同步，會另外提供 AGY 命令追蹤 ID。
- 使用完整 Codex job ID 取結果或取消。只有執行環境為該聊天提供可信的 `AGY_CODEX_SESSION_ID` 時，才有自動的聊天範圍可用。續接使用 `task --resume-job <job-id>`，選定要續接的既有任務。
- Companion 命令一律傳入 `--cwd '<已核對的絕對目錄>'`；多工作區會話的 Git 規模估算也用 `git -C` 指向同一目錄。
- Companion 按工作目錄劃分本機狀態。Git 工作目錄採儲存庫根目錄。根目錄為 `$PLUGIN_DATA/state`，未設定時為 `~/.gemini/antigravity/codex-companion/state`。任務紀錄、輸出與背景佇列資料儲存在該處。
- 需要 App Server 的命令由執行它的程序各自啟動直連，正常結束時關閉。背景任務由各自的工作程序執行及管理連線。

[操作與授權規則](references/operation.md) · [結果處理](references/results.md)

## 資料與測試

本機 CLI 會將任務及相關程式碼傳給你配置的模型服務。請只在已取得授權的專案使用。唯讀限制修改行為，無法替代資料存取控管。狀態目錄可能包含提示內容、路徑與審查結果，請勿上傳。

`node tests/smoke.mjs` 使用真實的 Codex CLI、暫存 Git 倉庫與本機模擬模型，檢查工作目錄、中文檔名、背景任務、狀態與結果。不需要模型帳號。可在 [Windows 測試紀錄](https://github.com/a11oydyyy/codex-companion-antigravity/actions/workflows/windows.yml) 查看 AGY 安裝與驗證結果。登入後的實際模型回覆及桌面聊天仍須在使用環境確認。

## 開發方式聲明

本專案沿用 OpenAI 的上游程式碼。Antigravity 移植版的程式碼與文件主要由 AI Agent 完成，OpenAI Codex 參與安全性修正、跨平台調整與測試，維護者負責整體方向與使用回饋。我們認為，由 AI Agent 開發的軟體應予以明確標示，並與人類開發的軟體有所區分。
