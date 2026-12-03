# Mini Workflow Editor

一個使用 React 與 TypeScript 開發的視覺化工作流程編輯器，設計概念參考 n8n 等節點式自動化工具。

使用者可以透過視覺化畫布建立、編輯及管理工作流程，利用節點之間的連線定義流程關係，並透過設定面板配置 API Request。

## 專案功能

### 1. 視覺化工作流程編輯
- 新增、選取及刪除工作流程節點。
- 透過拖曳調整節點在畫布上的位置。
- 建立節點之間的連線（Edges）。
- 刪除節點之間的連線。
- 透過設定面板編輯節點資訊。

### 2. API Request 設定
- 支援 GET、POST、PUT、DELETE HTTP Method。
- 設定 API URL 與 Request Headers。
- 直接從編輯器執行 API Request。
- 顯示請求中的 Loading 狀態、錯誤訊息及回應資料。
- 支援取消執行中的 Request。

### 3. 工作流程狀態管理
- 使用 React Context 集中管理工作流程狀態。
- 將資料狀態與操作方法分離管理。
- 支援 Undo / Redo。
- 支援鍵盤快捷鍵操作 Undo / Redo。
- 使用 LocalStorage 自動保存工作流程。
- 重新開啟頁面時還原先前保存的工作流程。

### 4. JSON 匯入與匯出
- 將工作流程匯出為 JSON 檔案。
- 從 JSON 檔案匯入工作流程。
- 匯入前進行資料格式與結構驗證。
- 避免不合法的工作流程資料直接進入應用程式狀態。

### 5. 自動化測試
- 使用 Vitest 建立測試環境。
- 使用 React Testing Library 測試元件互動。
- 測試 Workflow Provider 的狀態更新與操作。
- 測試 Undo / Redo 邏輯。
- 測試 JSON 匯入與資料驗證。

## 使用技術

| 類別 | 技術 |
|---|---|
| 前端框架 | React 19 |
| 程式語言 | TypeScript |
| 開發工具 | Vite |
| 流程畫布 | @xyflow/react |
| 狀態管理 | React Context、React Hooks |
| 樣式 | SCSS |
| 單元測試 | Vitest |
| 元件測試 | React Testing Library |
| 程式碼品質 | ESLint |

## 專案畫面

### 工作流程編輯畫布

<!-- 請放入 Canvas 畫面截圖 -->

### 節點設定面板

<!-- 請放入 Node Configuration 畫面截圖 -->

### 工作流程編輯與連線

<!-- 請放入節點連線畫面截圖 -->

## 專案技術重點

本專案除了實作基本的 CRUD 功能，也著重於 React 前端架構與狀態管理的設計。

- **React Context 架構設計：** 將 Workflow Data 與 Workflow Actions 分離，降低不必要的元件重新渲染。
- **自訂 Hooks：** 將 API Request 邏輯抽離成可重複使用的 Hook，並使用 AbortController 管理請求取消。
- **Undo / Redo：** 使用 Past、Present、Future 歷史狀態結構實作操作紀錄與還原功能。
- **資料持久化：** 使用 LocalStorage 保存工作流程，並在應用程式初始化時還原資料。
- **資料驗證：** JSON 匯入時進行 Runtime Validation，確保資料符合工作流程結構。
- **自動化測試：** 使用 Vitest 與 React Testing Library 驗證元件互動、狀態管理及資料處理邏輯。

## 環境需求

- Node.js
- npm

## 安裝與執行

### 1. 複製專案

```bash
git clone https://github.com/garudoAdventure/react-mini-workflow.git
cd mini-workflow-editor
```

### 2. 安裝依賴套件

```bash
npm install
```

### 3. 啟動開發環境

```bash
npm run dev
```

### 4. 執行測試

```bash
npm run test:run
```

### 5. 建置正式版本

```bash
npm run build
```

### 6. 預覽正式版本

```bash
npm run preview
```

## 未來規劃

- 增加更多類型的 Workflow Nodes。
- 擴充節點設定與流程驗證功能。
- 優化整體操作體驗與介面設計。
- 持續提升測試覆蓋率與程式碼品質。

## 專案目的

透過實作節點式工作流程編輯器，深入學習 React 元件設計、狀態管理、效能優化、自訂 Hooks、非同步操作與自動化測試，並將完整的前端開發流程整合成可展示的作品集專案。