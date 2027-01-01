# BioIsles 生物資訊作品集

六座技能島共用一份 Quarto 自動產生的專案清單。網站內的七篇文章均為虛構案例，圖表使用示意內容、合成資料或模擬切片。沒有使用公司或病人的資料。

## 複製資料夾，新增第一個專案

1. 複製整個 [`_template`](./_template/) 到 `projects/` 底下。將複本命名為 `my-project` 或其他簡短的英文名稱，使用小寫字母、數字與連字號。保持檔名為 `index.qmd`。資料夾名稱決定網址，分享後請盡量保留。
2. 打開 `projects/my-project/index.qmd`，修改檔案最上方兩條 `---` 之間的設定和下方內文。也可直接複製現有專案。每篇只需要一個資料夾。
3. 把可公開的圖放在該資料夾，更新檔名和圖說，移除不再使用的圖片。沒有圖片時，移除 `image` 整行與對應的插圖語法。
4. 在網站根目錄執行 `quarto render`，開啟 `_site/index.html`。確認兩座對應的島和「查看所有專案」都有這篇文章，且能點圖放大。若使用 GitHub Actions，推送到 main 也會重新建置。

```yaml
---
title: "分析中斷後，哪些步驟需要重跑？"
description: "用一句話說明你解決的問題和帶來的改變。"
categories: [pipelines, cleaning]
example: true
order: 8
image: workflow.png
---
```

- `categories` 決定出現在哪幾座島。第一個是清單顯示的主分類。多個分類只需寫一篇文章。
- `order` 越小越靠前。建議讓前三篇涵蓋不同的決策與圖表。
- `example: true` 在清單和內頁都標記為示意。以自己的公開經驗完整替換範例後，才改成 `example: false`。若文中仍有合成圖，請在圖說明確標明。
- `image` 指向清單縮圖，建議使用內文的其中一張圖片。檔名大小寫須完全一致。
- `_template/` 不會進入清單。移除示意專案時，將該專案整個資料夾移出 `projects/` 並重新建置。請勿直接改 `_site/`，它會在下次建置時更新。

| 技能島 | categories 裡的代號 |
| --- | --- |
| Pipelines | `pipelines` |
| Databases | `databases` |
| Data Harmonisation | `cleaning` |
| AWS Cloud | `aws` |
| Single-cell RNA-seq | `single-cell` |
| Spatial Transcriptomics | `spatial` |

## 插入流程圖、PCA 和切片

圖的前後各空一行。中括號內寫讀者能從圖上看出的結論，圓括號內是相對檔名。可重複插入任意多張圖。範例使用 PNG，其他常見格式如 WebP、JPEG 也可用。

```markdown
![原始資料按批次分離，平移後仍可辨認兩組模擬觀測。資料為合成。](pca.png){fig-alt="左右兩張同尺度的 PCA 散點圖，顏色代表批次，形狀代表群組。"}
```

可複製的版型有 [流程圖與決策表](./projects/workflow-recovery/index.qmd)、[PCA 與比較數據](./projects/batch-comparison/index.qmd)、[模擬切片與兩種空間尺度](./projects/spatial-scale/index.qmd)。每篇開頭用白話摘要，後面分別說明限制、角色、取捨、驗證和交付。若數字不能公開，可描述檢驗方法與工作方式的改變。

## 預覽與發布

- 在 [site.js](./site.js) 第一個設定填入 `profile.name` 與 `profile.linkedin`。空白時保留 BioIsles，隱藏 LinkedIn。日常編輯專案不需修改 JavaScript。
- 本機預覽可先[安裝 Quarto](https://quarto.org/docs/get-started/)，在 `_quarto.yml` 所在目錄執行 `quarto preview`。增刪資料夾後可用 `quarto render` 完整更新。網站不會執行分析程式，不需要 R 或 Python。
- 將解壓縮後的原始檔放入 GitHub 儲存庫根目錄，保留隱藏的 `.github/workflows/pages.yml` 和 `.gitignore`。在 GitHub 的 **Settings → Pages → Build and deployment → Source** 選 **GitHub Actions**。推送到 `main`，或從 **Actions → Publish BioIsles → Run workflow** 啟動。其他分支名稱需修改 [pages.yml](./.github/workflows/pages.yml)。
- 部署成功後，從 Pages 取得網址。履歷可放首頁，網址尾端加 `#projects` 可直接開清單，或加 `#skill/single-cell` 開特定島。開啟線上的文章後，按「複製專案連結」即可分享該篇。請勿將本機 `file://` 或 localhost 網址傳給別人。

## 公開前檢查

請將整個儲存庫都視為可公開內容。資料夾、檔名、圖層、圖片內嵌資訊、舊提交和圖上小字都可能洩密。不要把公司文件、原始切片、病人或樣本識別碼、內部路徑、雲端帳號或未核准的數據放進來。優先採用合成資料重畫圖表，逐張放大檢查。刪除已提交的檔案不會清除 Git 歷史。顯示或移除示意標籤都不會變更存取權限。

## 維護檔案對照

- `index.qmd`、`catalogue.ejs` 與 `app.js` 負責入口、篩選、專案卡片及舊版連結轉接。
- `scene.js` 和 `style.css` 控制群島與動畫。Three.js 使用[本機副本與授權](./vendor/three-LICENSE.txt)。未能載入 3D 時可透過分類按鈕進入文章。
- `projects/_metadata.yml` 套用共用的 `article.html`、`article.css` 與 `article.js`，統一內頁排版、圖片放大與連結複製。

部署設定可參考 [GitHub Pages 自訂工作流程](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) 和 [Quarto 安裝動作](https://github.com/quarto-dev/quarto-actions/tree/main/setup)。
