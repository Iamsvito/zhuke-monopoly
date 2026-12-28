# 竹科太太大富翁：竹北置產人生

在竹北擲骰、買地、收租的網頁大富翁。可以自己玩、同機輪流，或開房間和朋友連線。

## 馬上玩
- 網站版：放上 GitHub Pages 後直接開網址，電腦和手機都能玩（步驟見下方）。
- 單一檔案版：執行 `npm run build`，點兩下 `dist/竹科太太大富翁.html`。
- 改程式時可以直接打開 `index.html`，不用建置。

字型從 Google Fonts 載入，沒有網路時改用系統字型。

## 線上多人
最多 4 人同局，其他人可以觀戰，空位可以加電腦。斷線 15 秒或連續兩次逾時，會先由電腦代打，回來後接手。

### 網站版和單一檔案版（一般用這個）
1. 一個人按「線上多人 → 建立房間」，把連結或 5 碼代碼傳給朋友。單一檔案版要先把檔案傳給朋友，兩邊用同一份。
2. 朋友打開連結，按「加入房間」。
3. 斷線會自動接回來。不小心關掉分頁時，朋友按「回到房間」，房主按「繼續主持房間」，24 小時內有效。

做法和 KARDs 專案相同：[PeerJS](https://peerjs.com) 的免費公用伺服器只負責用代碼幫兩邊配對，接通後瀏覽器直接互傳。不同的是房主的頁面當裁判，朋友只會收到自己的道具和彩券。

- 房主最好用電腦，遊戲中分頁要一直開著。房主關掉分頁時，大家會停下來等他。
- 房主和朋友有辦法看到對方的 IP 位址，房主也看得到完整局面，所以只和認識的人玩。
- 有些公司、學校或行動網路會擋直接連線，換一個網路再試。PeerJS 附的中繼站目前連不上（2026-12-28），所以兩邊都不能直連時沒有備援，可以改用下面的 `start-online.bat`。
- 公用伺服器停擺時，在「進階」換成自己的：`npx peerjs --port 9000 --path /`。網站版要用 https 開頭的網址。

### 放到 GitHub Pages
1. 在 GitHub 開一個公開的儲存庫（例如 `zhuke-monopoly`），把這個資料夾的內容放在最上層。
2. Settings → Pages → Source 選 GitHub Actions。
3. 推到 `main` 就會自動測試、建置、發佈（`.github/workflows/deploy.yml`）。網址是 `https://帳號.github.io/zhuke-monopoly/`。

### 其他兩種連法
- **Claude 的頁面**：那裡會擋 PeerJS，改用頁面內的房間服務。擁有者用 Share 邀請朋友的 email，權限先選 Viewer，他連不上再改成 Editor（也能修改頁面，只給信任的人）。朋友要登入 Claude。這種連法會把資料廣播給同房的人，懂開發者工具的玩家看得到別人的道具。
- **自己的伺服器**：由伺服器當裁判，房主也看不到別人的道具。電腦要先裝 Node.js 18 以上，點兩下 `start-server.bat`（同一個 Wi-Fi）或 `start-online.bat`（產生公開網址）。Mac 或 Linux 用 `./start-server.sh`，加 `--public` 就是公開版。放到 Render、Railway 等平台時，啟動指令是 `npm start`，並設定 `TRUST_PROXY=1`。進行中的房間存在 `server/data/rooms.json`，伺服器重開後可以接續。

## 檔案
| 檔案 | 內容 |
|---|---|
| `js/data/board.js` | 52 格地圖、40 塊地產、地段、土地等級 |
| `js/data/jobs.js` | 7 種職業、角色台詞、12 種家庭消費 |
| `js/data/cards.js` | 50 張機會與命運卡 |
| `js/data/items.js` | 13 種道具、5 位神明、8 則新聞 |
| `js/engine.js` | 規則引擎，不碰畫面 |
| `js/ai.js` | AI 決策，只讀狀態、回傳動作 |
| `js/session.js` | 單機與同機對局 |
| `js/keep.js` | 瀏覽器存檔的最底層。直接打開檔案時多留一份備份 |
| `js/store.js` | 自動存檔、三個存檔位、存檔碼（會自動升級舊版存檔） |
| `js/scene3d.js` | 立體城市：道路、建築、角色、骰子、鏡頭 |
| `js/art.js` `js/audio.js` | 2D 圖示與平面棋盤美術、合成音效 |
| `js/dialogs.js` `js/ui.js` | 視窗、面板、動畫、流程 |
| `js/online/room.js` | 房間核心：座位、回合驗證、計時、代打、重連。所有連法共用 |
| `js/online/net.js` | 連線層：PeerJS 直連、Claude 頁面、WebSocket |
| `js/online/client.js` | 大廳、聊天、倒數、重連的畫面 |
| `server/` | 遊戲伺服器與 WebSocket，零依賴 |
| `tools/build.js` | 把整個遊戲包成一個 HTML，輸出到 `dist/` |
| `js/vendor/` | three.js 0.150.1、PeerJS 1.5.5（都是 MIT 授權） |

## 修改指南
- 調平衡：改 `js/data/` 裡的數字，再跑 `node test/sim.js 200` 看各職業與難度的勝率。
- 改規則：改完跑 `node test/fuzz.js 200`，它會混入亂按與不合法動作，逐步核對帳目。
- 改連線訊息的格式：把 `room.js` 的 `N.PROTO` 加 1，新舊版本就不會混著玩。地圖、卡牌等資料不同時會自動擋下。
- 換建築或角色造型：改 `scene3d.js` 的 `building()`、`person()`、`LAND`。
- 換路線：改 `scene3d.js` 的 `PATH`。畫面路線和規則無關，規則只認 0 到 51 的格子編號。
- 不支援 WebGL 的裝置會自動改用平面棋盤，設定裡也能手動切換。

## 測試
- `npm test`：AI 互打、亂按、房間核心、真的開伺服器連線。推到 GitHub 時會自動執行。
- 直連用三個瀏覽器和本機的配對伺服器打過完整對局，途中重整客人和房主、關掉配對伺服器，三邊結果一致（2026-12-28）。
- 公用配對伺服器確認能用（2026-12-28，用 KARDs 網站開房）。
- 還沒試過：在兩個不同網路之間對打、真的手機、在 Windows 上執行 `.bat` 檔。
