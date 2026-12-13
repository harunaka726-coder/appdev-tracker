# AppDev Tracker — App for App Dev Management

Android / iOS / Web のアプリ開発工程を、チェックマークと日付で進捗管理する MVP です。

## 技術スタック

- Vite + React 19 + TypeScript
- React Router
- Zustand（状態）
- localStorage（永続化）— `repositories/` 層で分離済み

## 起動

```bash
npm install
npm run dev
```

## 画面

| パス | 内容 |
|------|------|
| `/` | アプリ一覧（Dashboard） |
| `/apps/:appId` | 工程管理（スマホ: タブ / PC: 横並び） |
| `/review` | 所要日数集計 & カレンダー |

## データ

初回起動時にサンプルアプリ 3 件（FocusTimer / MealLog / Portfolio Site）を投入します。  
ブラウザの localStorage キー: `app-for-app-dev:v1`
