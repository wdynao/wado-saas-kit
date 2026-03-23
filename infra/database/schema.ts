import { sqliteTable, text, integer, real, index, uniqueIndex } from "drizzle-orm/sqlite-core";

// CRマスタ
export const creatives = sqliteTable("creatives", {
  crId: text("cr_id").primaryKey(),
  crName: text("cr_name").notNull(),
  mediaType: text("media_type", { enum: ["image", "video"] }).notNull(),
  dataSource: text("data_source").notNull(),
  campaign: text("campaign"),
  adGroup: text("ad_group"),
  deliveryTarget: text("delivery_target"),
  imageUrl: text("image_url"),
  deliveryStartDate: text("delivery_start_date"),
  deliveryEndDate: text("delivery_end_date"),
  medium: text("medium"),
}, (table) => [
  index("idx_creatives_delivery").on(table.deliveryStartDate, table.deliveryEndDate),
]);

// パフォーマンス数値（日次）
export const crMetrics = sqliteTable("cr_metrics", {
  metricsId: integer("metrics_id").primaryKey({ autoIncrement: true }),
  crId: text("cr_id").notNull().references(() => creatives.crId),
  metricsDate: text("metrics_date").notNull(),
  imp: integer("imp"),
  click: integer("click"),
  cv: integer("cv"),
  cost: real("cost"),
  ctr: real("ctr"),
  cpc: real("cpc"),
  cvr: real("cvr"),
  cpa: real("cpa"),
  roas: real("roas"),
}, (table) => [
  index("idx_cr_metrics_cr_id").on(table.crId),
  index("idx_cr_metrics_ctr").on(table.ctr),
  index("idx_cr_metrics_cvr").on(table.cvr),
  index("idx_cr_metrics_imp").on(table.imp),
  index("idx_cr_metrics_cpa").on(table.cpa),
]);

// タグマスタ
export const tags = sqliteTable("tags", {
  tagId: integer("tag_id").primaryKey({ autoIncrement: true }),
  axisName: text("axis_name").notNull(),
  valueName: text("value_name").notNull(),
  mediaType: text("media_type", { enum: ["image", "video"] }).notNull(),
}, (table) => [
  index("idx_tags_axis_name").on(table.axisName),
]);

// CRとタグの中間テーブル
export const crTags = sqliteTable("cr_tags", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  crId: text("cr_id").notNull().references(() => creatives.crId),
  tagId: integer("tag_id").notNull().references(() => tags.tagId),
  analyzedAt: integer("analyzed_at", { mode: "timestamp" }).notNull(),
}, (table) => [
  index("idx_cr_tags_cr_id").on(table.crId),
  index("idx_cr_tags_tag_id").on(table.tagId),
  uniqueIndex("uq_cr_tag").on(table.crId, table.tagId),
]);
