# 個人健康追蹤系統

一個結合 Claude AI 的個人健康管理平台，幫助你追蹤身體狀況、分析醫療記錄並提供健康建議。

## 功能

- **生理指標追蹤** — 體重、血壓、血糖、心跳、體溫
- **症狀記錄** — 記錄身體不適，含嚴重度、位置、持續時間
- **藥物管理** — 追蹤服藥清單與每日服藥記錄
- **生活習慣** — 睡眠、運動、飲食、壓力、心情
- **醫療報告 OCR** — 上傳健檢報告圖片，Claude Vision 自動提取數值
- **AI 趨勢分析** — 分析健康數據趨勢，提供個人化建議（串流回應）
- **AI 定期評估** — 定期全面健康評估，含各面向評分
- **AI 問診聊天** — 描述症狀，AI 建議適合就醫科別，對話記錄自動保存

## 快速開始

### 1. 安裝依賴

```bash
npm install
```

### 2. 設定環境變數

```bash
cp .env.local.example .env.local
```

編輯 `.env.local`，填入你的 Anthropic API Key：

```
ANTHROPIC_API_KEY=your_api_key_here
```

### 3. 初始化資料庫

```bash
npx prisma migrate dev
```

### 4. 啟動開發伺服器

```bash
npm run dev
```

開啟 [http://localhost:3000](http://localhost:3000)

## 技術架構

- **Next.js 16** (App Router, TypeScript)
- **Tailwind CSS** — 樣式
- **SQLite + Prisma 7** — 本地資料庫
- **Anthropic SDK** — Claude Sonnet 4.6
  - Vision API：醫療報告 OCR
  - Messages API：健康分析（含 SSE 串流）、問診聊天
  - Prompt Caching：所有系統提示啟用快取，降低 API 費用
- **Recharts** — 健康數據趨勢圖

## 注意事項

本系統提供的 AI 分析和問診建議**僅供參考**，不構成醫療診斷。如有健康疑慮，請諮詢專業醫師。
