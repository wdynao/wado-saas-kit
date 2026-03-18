import type { Route } from "./+types/_index";
import { createDb, creatives, crMetrics, crTags, tags } from "~/infra/database";
import { eq, desc, sql } from "drizzle-orm";
import {
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  Chip,
  Image,
} from "@heroui/react";

export const loader = async ({ context }: Route.LoaderArgs) => {
  const db = createDb(context.cloudflare.env.DB);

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

  const crTagsData = await db
    .select({
      crId: crTags.crId,
      axisName: tags.axisName,
      valueName: tags.valueName,
    })
    .from(crTags)
    .innerJoin(tags, eq(crTags.tagId, tags.tagId));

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

// タグの色を軸名で分ける
const tagColors: Record<string, "primary" | "secondary" | "success" | "warning" | "danger" | "default"> = {
  "大カテゴリ": "primary",
  "中カテゴリ": "secondary",
  "背景（場所）": "success",
  "背景（テイスト）": "success",
  "背景（パターン）": "success",
  "背景（カラー）": "success",
  "背景（素材）": "success",
  "枠": "warning",
  "エフェクト": "danger",
  "画像内テキスト": "default",
  "フォント": "default",
  "フォントカラー": "default",
  "ロゴ": "warning",
  "CTA": "danger",
};

function getTagColor(axis: string): "primary" | "secondary" | "success" | "warning" | "danger" | "default" {
  return tagColors[axis] ?? "default";
}

const columns = [
  { key: "thumbnail", label: "サムネイル" },
  { key: "name", label: "CR名" },
  { key: "period", label: "配信期間" },
  { key: "imp", label: "imp" },
  { key: "click", label: "click" },
  { key: "cv", label: "CV" },
  { key: "ctr", label: "CTR" },
  { key: "cvr", label: "CVR" },
  { key: "tags", label: "タグ" },
];

export default function CreativeList({ loaderData }: Route.ComponentProps) {
  const { creatives } = loaderData;

  return (
    <div className="w-full max-w-[1400px] mx-auto px-6 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">クリエイティブ一覧</h1>
        <p className="text-sm text-default-500 mt-1">{creatives.length}件</p>
      </div>

      <Table aria-label="クリエイティブ一覧">
        <TableHeader columns={columns}>
          {(column) => (
            <TableColumn
              key={column.key}
              align={["imp", "click", "cv", "ctr", "cvr"].includes(column.key) ? "end" : "start"}
            >
              {column.label}
            </TableColumn>
          )}
        </TableHeader>
        <TableBody items={creatives} emptyContent="クリエイティブがありません">
          {(cr: Creative) => (
            <TableRow key={cr.crId}>
              <TableCell>
                <Image
                  src={cr.imageUrl ?? undefined}
                  alt={cr.crName}
                  width={64}
                  height={64}
                  className="object-cover"
                  fallbackSrc="https://via.placeholder.com/64"
                />
              </TableCell>
              <TableCell>
                <div className="max-w-[200px]">
                  <p className="font-medium truncate">{cr.crName}</p>
                  <p className="text-xs text-default-500">{cr.dataSource}</p>
                </div>
              </TableCell>
              <TableCell>
                <span className="text-sm">
                  {cr.deliveryStartDate ?? "-"} 〜 {cr.deliveryEndDate ?? "-"}
                </span>
              </TableCell>
              <TableCell>
                <span className="tabular-nums">{cr.imp.toLocaleString()}</span>
              </TableCell>
              <TableCell>
                <span className="tabular-nums">{cr.click.toLocaleString()}</span>
              </TableCell>
              <TableCell>
                <span className="tabular-nums">{cr.cv.toLocaleString()}</span>
              </TableCell>
              <TableCell>
                <span className="tabular-nums font-medium">{cr.ctr.toFixed(2)}%</span>
              </TableCell>
              <TableCell>
                <span className="tabular-nums font-medium">{cr.cvr.toFixed(2)}%</span>
              </TableCell>
              <TableCell>
                <div className="flex flex-wrap gap-1 max-w-[250px]">
                  {cr.tags.map((tag, i) => (
                    <Chip key={i} size="sm" color={getTagColor(tag.axis)} variant="flat">
                      {tag.value}
                    </Chip>
                  ))}
                </div>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
