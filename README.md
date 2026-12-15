# 裝甲誌 · 主力戰車機體資料庫

以純 **HTML5 + CSS3 + Vanilla JavaScript（ES6）** 建構之主力戰車（Main Battle Tank）中文靜態單頁應用程式（SPA），完全不使用 TypeScript 或任何前端框架編譯步驟，可直接透過 GitHub Pages「Deploy from a branch」直接上線。

## 目錄結構

```text
.
├── index.html               # 單頁應用程式（SPA）主入口
├── .nojekyll                # 確保 GitHub Pages 直接提供靜態資源
├── css/
│   └── styles.css           # 純 CSS3 視覺樣式與響應式排版
├── js/
│   ├── tanks-data.js        # 14 型主力戰車規格檔案、世代脈絡與技術百科資料集
│   └── app.js               # Hash 路由、搜尋篩選、戰力對比雷達圖與互動邏輯
└── images/                  # 依國別分類存放之實車影像檔案
    ├── usa/
    ├── germany/
    ├── uk/
    ├── france/
    ├── korea/
    ├── japan/
    ├── israel/
    ├── russia/
    ├── china/
    └── italy/
```

## GitHub Pages 部署步驟（Deploy from a branch）

1. 將本專案所有檔案推送至 GitHub 儲存庫（例如 `main` 分支）。
2. 前往儲存庫頁面的 **Settings → Pages**。
3. 在 **Build and deployment → Source** 選擇 **Deploy from a branch**。
4. **Branch** 選擇 `main`（或您存放程式碼的分支），資料夾選擇 `/ (root)`，點擊 **Save**。
5. 等待數十秒完成部署後，即可透過 `https://<您的帳號>.github.io/<儲存庫名稱>/` 瀏覽完整資料庫。
