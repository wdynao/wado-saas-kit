import type { Route } from "./+types/_index";
import { createDb, creatives, crMetrics, crTags, tags } from "~/infra/database";
import { eq, desc, sql } from "drizzle-orm";
import { useState } from "react";

export const loader = async ({ context }: Route.LoaderArgs) => {
  const db = createDb(context.cloudflare.env.DB);

  // クリエイティブと最新メトリクスを取得
  const creativesWithMetrics = await db
    .select({
      crId: creatives.crId,
      crName: creatives.crName,
      mediaType: creatives.mediaType,
      dataSource: creatives.dataSource,
      imageUrl: creatives.imageUrl,
      deliveryStartDate: creatives.deliveryStartDate,
      deliveryEndDate: creatives.deliveryEndDate,
      imp: sql<number>`COALESCE(SUM(${crMetrics.imp}), 0)`,
      click: sql<number>`COALESCE(SUM(${crMetrics.click}), 0)`,
      cv: sql<number>`COALESCE(SUM(${crMetrics.cv}), 0)`,
      cost: sql<number>`COALESCE(SUM(${crMetrics.cost}), 0)`,
      ctr: sql<number>`CASE WHEN SUM(${crMetrics.imp}) > 0 THEN CAST(SUM(${crMetrics.click}) AS REAL) / SUM(${crMetrics.imp}) * 100 ELSE 0 END`,
      cvr: sql<number>`CASE WHEN SUM(${crMetrics.click}) > 0 THEN CAST(SUM(${crMetrics.cv}) AS REAL) / SUM(${crMetrics.click}) * 100 ELSE 0 END`,
    })
    .from(creatives)
    .leftJoin(crMetrics, eq(creatives.crId, crMetrics.crId))
    .groupBy(creatives.crId)
    .orderBy(desc(sql`ctr`));

  // 各クリエイティブのタグを取得
  const crTagsData = await db
    .select({
      crId: crTags.crId,
      axisName: tags.axisName,
      valueName: tags.valueName,
    })
    .from(crTags)
    .innerJoin(tags, eq(crTags.tagId, tags.tagId));

  // タグをクリエイティブIDでグループ化
  const tagsByCrId = crTagsData.reduce<Record<string, Array<{ axis: string; value: string }>>>((acc, tag) => {
    if (!acc[tag.crId]) {
      acc[tag.crId] = [];
    }
    acc[tag.crId].push({ axis: tag.axisName, value: tag.valueName });
    return acc;
  }, {});

  return {
    creatives: creativesWithMetrics.map((cr) => ({
      ...cr,
      tags: tagsByCrId[cr.crId] ?? [],
    })),
  };
};

type ViewMode = "list" | "grid";

export default function CreativeList({ loaderData }: Route.ComponentProps) {
  const { creatives } = loaderData;
  const [viewMode, setViewMode] = useState<ViewMode>("list");

  return (
    <div className="w-full max-w-7xl mx-auto px-6 py-8">
      {/* ヘッダー */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-primary">クリエイティブ一覧</h1>
          <p className="text-sm text-muted-foreground mt-1">{creatives.length}件</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setViewMode("list")}
            className={`px-3 py-1.5 text-sm border transition-colors ${
              viewMode === "list"
                ? "border-foreground text-foreground"
                : "border-muted text-muted-foreground hover:border-foreground/50"
            }`}
          >
            リスト
          </button>
          <button
            onClick={() => setViewMode("grid")}
            className={`px-3 py-1.5 text-sm border transition-colors ${
              viewMode === "grid"
                ? "border-foreground text-foreground"
                : "border-muted text-muted-foreground hover:border-foreground/50"
            }`}
          >
            グリッド
          </button>
        </div>
      </div>

      {/* 一覧 */}
      {creatives.length === 0 ? (
        <p className="text-muted-foreground text-center py-12">クリエイティブがありません</p>
      ) : viewMode === "list" ? (
        <ListView creatives={creatives} />
      ) : (
        <GridView creatives={creatives} />
      )}
    </div>
  );
}

type Creative = {
  crId: string;
  crName: string;
  mediaType: string;
  dataSource: string;
  imageUrl: string | null;
  deliveryStartDate: string | null;
  deliveryEndDate: string | null;
  imp: number;
  click: number;
  cv: number;
  cost: number;
  ctr: number;
  cvr: number;
  tags: Array<{ axis: string; value: string }>;
};

function ListView({ creatives }: { creatives: Creative[] }) {
  return (
    <div className="flex flex-col gap-3">
      {creatives.map((cr) => (
        <div
          key={cr.crId}
          className="flex gap-4 p-4 border border-muted hover:border-foreground/20 transition-colors"
        >
          {/* サムネイル */}
          <div className="w-24 h-24 bg-muted flex-shrink-0 flex items-center justify-center">
            {cr.imageUrl ? (
              <img src={cr.imageUrl} alt={cr.crName} className="w-full h-full object-cover" />
            ) : (
              <span className="text-xs text-muted-foreground">No Image</span>
            )}
          </div>

          {/* 情報 */}
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-primary truncate">{cr.crName}</h3>
            <p className="text-xs text-muted-foreground mt-1">
              {cr.dataSource} | {cr.deliveryStartDate ?? "-"} 〜 {cr.deliveryEndDate ?? "-"}
            </p>

            {/* メトリクス */}
            <div className="flex gap-4 mt-2 text-sm">
              <span>
                CTR: <strong className="text-primary">{cr.ctr.toFixed(2)}%</strong>
              </span>
              <span>
                CVR: <strong className="text-primary">{cr.cvr.toFixed(2)}%</strong>
              </span>
              <span className="text-muted-foreground">
                imp: {cr.imp.toLocaleString()}
              </span>
            </div>

            {/* タグ */}
            {cr.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {cr.tags.slice(0, 5).map((tag, i) => (
                  <span
                    key={i}
                    className="px-2 py-0.5 text-xs bg-muted text-muted-foreground"
                  >
                    {tag.value}
                  </span>
                ))}
                {cr.tags.length > 5 && (
                  <span className="px-2 py-0.5 text-xs text-muted-foreground">
                    +{cr.tags.length - 5}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

function GridView({ creatives }: { creatives: Creative[] }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {creatives.map((cr) => (
        <div
          key={cr.crId}
          className="border border-muted hover:border-foreground/20 transition-colors"
        >
          {/* サムネイル */}
          <div className="aspect-square bg-muted flex items-center justify-center">
            {cr.imageUrl ? (
              <img src={cr.imageUrl} alt={cr.crName} className="w-full h-full object-cover" />
            ) : (
              <span className="text-xs text-muted-foreground">No Image</span>
            )}
          </div>

          {/* 情報 */}
          <div className="p-3">
            <h3 className="font-bold text-primary text-sm truncate">{cr.crName}</h3>
            <div className="flex gap-2 mt-1 text-xs">
              <span>
                CTR: <strong>{cr.ctr.toFixed(2)}%</strong>
              </span>
              <span>
                CVR: <strong>{cr.cvr.toFixed(2)}%</strong>
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
