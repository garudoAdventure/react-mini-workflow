# Mini Workflow Editor

[線上 Demo](https://garudoadventure.github.io/react-mini-workflow/)

[GitHub Repository](https://github.com/garudoAdventure/react-mini-workflow)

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
- 使用 Redux Toolkit 集中管理工作流程狀態。
- 透過自訂 Hooks 將資料讀取與操作方法分離，元件不需直接接觸 Store。
- 以自製的 Higher-Order Reducer 支援 Undo / Redo。
- 支援鍵盤快捷鍵操作 Undo / Redo。
- 透過 Store 訂閱，在狀態變更時自動保存至 LocalStorage。
- 重新開啟頁面時還原先前保存的工作流程。

### 4. JSON 匯入與匯出
- 將工作流程匯出為 JSON 檔案。
- 從 JSON 檔案匯入工作流程。
- 匯入前進行資料格式與結構驗證。
- 避免不合法的工作流程資料直接進入應用程式狀態。

### 5. 自動化測試
- 使用 Vitest 建立測試環境。
- 使用 React Testing Library 測試元件互動。
- 依模組拆分測試：Slice Reducers、Undo / Redo Reducer、LocalStorage 持久化。
- 使用 `renderWithStore` 輔助函式，為每個元件測試建立獨立的 Store。
- 測試 JSON 匯入與資料驗證。

## 使用技術

| 類別 | 技術 |
|---|---|
| 前端框架 | React 19 |
| 程式語言 | TypeScript |
| 開發工具 | Vite |
| 流程畫布 | @xyflow/react |
| 狀態管理 | Redux Toolkit、React Redux |
| 樣式 | SCSS |
| 單元測試 | Vitest |
| 元件測試 | React Testing Library |
| 程式碼品質 | ESLint |

## 專案畫面

### 工作流程畫布
![Workflow Canvas](public/screenshots/workflow-canvas.png)

## 專案技術重點

本專案除了實作基本的 CRUD 功能，也著重於 React 前端架構與狀態管理的設計。

- **Redux Toolkit 狀態管理：** 使用 `createSlice` 定義工作流程的 Reducers，搭配 Immer 以可變寫法產生不可變狀態；透過 `prepare` callback 產生節點與連線 ID，讓 Reducer 保持純函式。
- **Undo / Redo Higher-Order Reducer：** 以 `undoable()` 包裝 Workflow Reducer，自動記錄 Past、Present、Future 歷史狀態；狀態未改變的 Action 不會寫入歷史紀錄。
- **自訂 Hooks：** 將 API Request 邏輯抽離成可重複使用的 Hook，並使用 AbortController 管理請求取消。
- **型別安全的 Hooks：** 使用 `useDispatch.withTypes` / `useSelector.withTypes` 建立 `useAppDispatch`、`useAppSelector`。
- **資料持久化：** 以 `preloadedState` 在建立 Store 時從 LocalStorage 還原資料，並透過 `store.subscribe` 僅在工作流程內容變更時寫回。
- **資料驗證：** JSON 匯入時進行 Runtime Validation，確保資料符合工作流程結構。
- **自動化測試：** 使用 Vitest 與 React Testing Library 驗證元件互動、狀態管理及資料處理邏輯。

## Redux 架構

```
src/
├── store/
│   ├── store.ts           # 建立 Store（makeStore）、型別定義、LocalStorage 訂閱
│   ├── workflowSlice.ts   # 節點與連線的 Reducers / Actions
│   ├── undoable.ts        # Undo / Redo Higher-Order Reducer
│   ├── persistence.ts     # LocalStorage 讀取與寫入
│   └── initialWorkflow.ts # 預設工作流程資料
├── hooks/
│   ├── hook.ts            # useAppDispatch、useAppSelector
│   └── useWorkflow.ts     # useWorkflowData、useWorkflowActions
└── test/
    └── renderWithStore.tsx # 測試用 Store 與 Provider 包裝
```

State 結構如下，`workflow` 由 `undoable()` 包裝，實際的工作流程資料位於 `present`：

```ts
{
  workflow: {
    past: WorkflowState[];
    present: {
      nodesById: Record<string, WorkflowNode>;
      nodeIds: string[];
      edges: WorkflowEdge[];
    };
    future: WorkflowState[];
  }
}
```

資料流程：

1. 元件透過 `useWorkflowActions()` 呼叫操作（例如 `addNode`），內部 dispatch 對應的 Action。
2. `undoable()` 將 Action 交給 `workflowSlice` 處理；若狀態有改變，便把舊的 `present` 推入 `past`。
3. 元件透過 `useWorkflowData()` 取得最新狀態並重新渲染。
4. `store.subscribe` 偵測到 `present` 改變後，將工作流程寫入 LocalStorage。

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

## 專案目的

透過實作節點式工作流程編輯器，深入學習 React 元件設計、狀態管理（從 React Context 重構為 Redux Toolkit）、效能優化、自訂 Hooks、非同步操作與自動化測試，並將完整的前端開發流程整合成可展示的作品集專案。