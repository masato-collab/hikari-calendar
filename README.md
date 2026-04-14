# Hikari Calendar 2026

FXトレーダー「ひかり」さんの特典年間ウェブカレンダー。
[Rainbow Project](https://github.com/) シリーズの姉妹コンテンツです。

## 特徴

- 🌈 2026年専用の月めくりカレンダー
- 📝 日ごとのメモ機能(localStorage に保存)
- 🎨 月ごとに変化するアクセントカラー
- 🖼️ 各月のひかりさん画像と格言を表示
- 💾 データのエクスポート / インポート対応
- ⌨️ キーボード操作対応(矢印キーで月切替、数字キーで月ジャンプ)
- 📱 レスポンシブ対応

## 使い方

1. ブラウザで [https://yourname.github.io/hikari-calendar/](https://yourname.github.io/hikari-calendar/) を開く
2. 日付をクリックしてメモを書く
3. 保存するとブラウザ内(localStorage)に自動保存される
4. 他の端末で使いたい時は「データ管理」からエクスポート → インポート

## 技術構成

- Vanilla HTML / CSS / JavaScript(フレームワーク不使用)
- CSS 変数による月別アクセントカラー管理
- localStorage によるデータ永続化
- GitHub Pages でホスティング

## ディレクトリ構造

```
hikari-calendar/
├─ index.html
├─ 404.html
├─ css/style.css
├─ js/
│  ├─ app.js        # メインロジック
│  ├─ calendar.js   # カレンダー生成
│  ├─ storage.js    # localStorage管理
│  ├─ quotes.js     # 12ヶ月の格言データ
│  └─ holidays.js   # 2026年日本の祝日
└─ assets/
   ├─ images/       # ひかりさん画像(SVGプレースホルダー)
   ├─ logo.svg
   ├─ favicon.svg
   └─ og-image.svg
```

## ひかりさん画像の差し替え

`assets/images/hikari-01.svg` 〜 `hikari-12.svg` がプレースホルダーとして置かれています。
同名で `.jpg` ファイル(`hikari-01.jpg` など)を同じディレクトリに置くと、自動的に JPG が優先表示されます。

推奨サイズ: 600×600 px 以上の正方形。

## キーボードショートカット

| キー | 動作 |
|------|------|
| ← / → | 前月 / 翌月 |
| 1〜9, 0, -, = | 1月〜12月へジャンプ |
| Esc | モーダルを閉じる |

## ライセンス

個人利用目的の特典コンテンツです。

---

🌈 Rainbow Project Series
