# Codex 審查執行模式

先依 [共同操作規則](operation.md) 核對授權及固定工作目錄。只在已授權的儲存庫根目錄收集審查資料，包括 Codex 從變更摘要繼續自行查證時。只讀取實際位置仍在授權根目錄內的檔案，遇到指向範圍外的符號連結時跳過，將證據缺口寫進報告。使用者已指定等待或背景時，直接照其指示。明確指定 `--wait` 時傳入 `--wait`，明確指定 `--background` 時傳入 `--background`。

若未指定模式，可在已獲授權的工作目錄用 `git -C '<已核對的絕對目錄>' status --short --untracked-files=all`、`git -C '<已核對的絕對目錄>' diff --shortstat --cached` 及 `git -C '<已核對的絕對目錄>' diff --shortstat` 估算工作樹的變更規模。未追蹤檔案也算變更。分支審查或 `auto` 下工作樹乾淨時，工作樹統計無法判斷分支 diff 是否為空，不以它回報無變更。很小的改動可推薦等待，明顯較大或範圍不明時可推薦背景。需要使用者選擇時，用 `ask_question` 詢問 `Wait for results` 或 `Run in background`，推薦項置頂並加 `(Recommended)`。若未指定且無須選擇，使用前景等待。

以 `run_command` 執行各技能列出的命令。前景可設定 `WaitMsBeforeAsync: 10000`。背景可設定較短等待，並依 [共同操作規則](operation.md#辨認背景任務) 取得真實狀態與追蹤 ID。依 [結果處理](results.md) 交付後結束審查。
