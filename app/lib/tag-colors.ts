// タグカラー定義（共通ユーティリティ）

export type TagColor = "primary" | "secondary" | "success" | "warning" | "danger" | "default";

const tagColorMap: Record<string, TagColor> = {
  "大カテゴリ": "primary",
  "中カテゴリ": "primary",
  "背景（場所）": "success",
  "背景（テイスト）": "success",
  "背景（パターン）": "success",
  "背景（カラー）": "success",
  "背景（素材）": "success",
  "枠": "warning",
  "エフェクト": "warning",
  "画像内テキスト": "default",
  "フォント": "default",
  "フォントカラー": "secondary",
  "ロゴ": "danger",
  "CTA": "danger",
};

export function getTagColor(axis: string): TagColor {
  return tagColorMap[axis] ?? "default";
}
