import type { Route } from "./+types/[crId]";
import { creatives, crMetrics, crTags, tags } from "@infra/database";
import { eq, sql } from "drizzle-orm";
import { createSignedMediaUrl } from "~/lib/media-signed-url";
import { getTagColor } from "~/lib/tag-colors";
import { Card, CardBody, CardHeader, Chip, Divider } from "@heroui/react";
import { Link } from "react-router";
import { ArrowLeft, Calendar, Database, Image as ImageIcon, Globe } from "lucide-react";

export const loader = async ({ context, params }: Route.LoaderArgs) => {
  const { db } = context;
  const { crId } = params;

  const [creative] = await db
    .select({
      crId: creatives.crId,
      crName: creatives.crName,
      mediaType: creatives.mediaType,
      dataSource: creatives.dataSource,
      campaign: creatives.campaign,
      adGroup: creatives.adGroup,
      deliveryTarget: creatives.deliveryTarget,
      imageUrl: creatives.imageUrl,
      deliveryStartDate: creatives.deliveryStartDate,
      deliveryEndDate: creatives.deliveryEndDate,
      medium: creatives.medium,
      imp: sql<number>`COALESCE(SUM(${crMetrics.imp}), 0)`,
      click: sql<number>`COALESCE(SUM(${crMetrics.click}), 0)`,
      cv: sql<number>`COALESCE(SUM(${crMetrics.cv}), 0)`,
      cost: sql<number>`COALESCE(SUM(${crMetrics.cost}), 0)`,
      ctr: sql<number>`CASE WHEN SUM(${crMetrics.imp}) > 0 THEN CAST(SUM(${crMetrics.click}) AS REAL) / SUM(${crMetrics.imp}) * 100 ELSE 0 END`,
      cvr: sql<number>`CASE WHEN SUM(${crMetrics.click}) > 0 THEN CAST(SUM(${crMetrics.cv}) AS REAL) / SUM(${crMetrics.click}) * 100 ELSE 0 END`,
      cpa: sql<number>`CASE WHEN SUM(${crMetrics.cv}) > 0 THEN CAST(SUM(${crMetrics.cost}) AS REAL) / SUM(${crMetrics.cv}) ELSE 0 END`,
      cpc: sql<number>`CASE WHEN SUM(${crMetrics.click}) > 0 THEN CAST(SUM(${crMetrics.cost}) AS REAL) / SUM(${crMetrics.click}) ELSE 0 END`,
      roas: sql<number>`COALESCE(AVG(${crMetrics.roas}), 0)`,
    })
    .from(creatives)
    .leftJoin(crMetrics, eq(creatives.crId, crMetrics.crId))
    .where(eq(creatives.crId, crId))
    .groupBy(creatives.crId);

  if (!creative) {
    throw new Response("Creative not found", { status: 404 });
  }

  const crTagsData = await db
    .select({
      axisName: tags.axisName,
      valueName: tags.valueName,
    })
    .from(crTags)
    .innerJoin(tags, eq(crTags.tagId, tags.tagId))
    .where(eq(crTags.crId, crId));

  const authToken = context.cloudflare.env.AUTH_TOKEN;
  const signedImageUrl = await createSignedMediaUrl(creative.imageUrl, authToken);

  return {
    creative: {
      ...creative,
      signedImageUrl,
      tags: crTagsData.map((t) => ({ axis: t.axisName, value: t.valueName })),
    },
  };
};

function MetricCard({ label, value, subValue }: { label: string; value: string; subValue?: string }) {
  return (
    <Card shadow="sm">
      <CardBody className="p-4">
        <p className="text-sm text-default-500">{label}</p>
        <p className="text-2xl font-bold tabular-nums mt-1">{value}</p>
        {subValue && <p className="text-xs text-default-400 mt-1">{subValue}</p>}
      </CardBody>
    </Card>
  );
}

export default function CreativeDetail({ loaderData }: Route.ComponentProps) {
  const { creative } = loaderData;

  return (
    <div className="w-full max-w-[1200px] mx-auto px-6 py-8">
      <Link
        to="/creatives"
        className="inline-flex items-center gap-2 text-default-500 hover:text-foreground transition-colors mb-6"
      >
        <ArrowLeft size={16} />
        <span>一覧に戻る</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <Card shadow="sm">
            <CardBody className="p-0">
              <div className="aspect-square bg-default-100 flex items-center justify-center overflow-hidden">
                {creative.signedImageUrl ? (
                  <img
                    src={creative.signedImageUrl}
                    alt={creative.crName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-2 text-default-400">
                    <ImageIcon size={48} />
                    <span className="text-sm">No Image</span>
                  </div>
                )}
              </div>
            </CardBody>
          </Card>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <Card shadow="sm">
            <CardHeader className="pb-0">
              <h1 className="text-xl font-bold">{creative.crName}</h1>
            </CardHeader>
            <CardBody className="pt-3">
              <div className="flex flex-wrap gap-4 text-sm text-default-500">
                <div className="flex items-center gap-2">
                  <Database size={14} />
                  <span>{creative.dataSource}</span>
                </div>
                {creative.campaign && (
                  <div className="flex items-center gap-2">
                    <span className="text-default-400">キャンペーン:</span>
                    <span>{creative.campaign}</span>
                  </div>
                )}
                {creative.adGroup && (
                  <div className="flex items-center gap-2">
                    <span className="text-default-400">グループ:</span>
                    <span>{creative.adGroup}</span>
                  </div>
                )}
                {creative.deliveryTarget && (
                  <div className="flex items-center gap-2">
                    <span className="text-default-400">配信先:</span>
                    <span>{creative.deliveryTarget}</span>
                  </div>
                )}
                {creative.medium && (
                  <div className="flex items-center gap-2">
                    <Globe size={14} />
                    <span>{creative.medium}</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <ImageIcon size={14} />
                  <span>{creative.mediaType}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar size={14} />
                  <span>
                    {creative.deliveryStartDate ?? "-"} 〜 {creative.deliveryEndDate ?? "-"}
                  </span>
                </div>
              </div>

              {creative.tags.length > 0 && (
                <>
                  <Divider className="my-4" />
                  <div className="flex flex-wrap gap-2">
                    {creative.tags.map((tag, i) => (
                      <Chip key={i} size="sm" color={getTagColor(tag.axis)} variant="flat">
                        <span className="text-xs text-default-400 mr-1">{tag.axis}:</span>
                        {tag.value}
                      </Chip>
                    ))}
                  </div>
                </>
              )}
            </CardBody>
          </Card>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <MetricCard label="Impression" value={creative.imp.toLocaleString()} />
            <MetricCard label="Click" value={creative.click.toLocaleString()} />
            <MetricCard label="CV" value={creative.cv.toLocaleString()} />
            <MetricCard
              label="Cost"
              value={`¥${creative.cost.toLocaleString()}`}
            />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <MetricCard label="CTR" value={`${creative.ctr.toFixed(2)}%`} />
            <MetricCard label="CVR" value={`${creative.cvr.toFixed(2)}%`} />
            <MetricCard
              label="CPC"
              value={creative.click > 0 ? `¥${Math.round(creative.cpc).toLocaleString()}` : "-"}
            />
            <MetricCard
              label="CPA"
              value={creative.cv > 0 ? `¥${Math.round(creative.cpa).toLocaleString()}` : "-"}
            />
            <MetricCard
              label="ROAS"
              value={creative.roas > 0 ? `${creative.roas.toFixed(0)}%` : "-"}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
