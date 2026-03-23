import type { Route } from "./+types/import-creatives";
import { creatives, crMetrics } from "@infra/database";
import { eq } from "drizzle-orm";
import { z } from "zod";

const rowSchema = z.object({
  開始日: z.string(),
  終了日: z.string(),
  アカウント名: z.string(),
  キャンペーン: z.string(),
  グループ: z.string(),
  タイトル: z.string().default(""),
  広告名: z.string(),
  配信先: z.string(),
  CR: z.string(),
  imp: z.number(),
  click: z.number(),
  CV: z.number(),
  広告費: z.number(),
  CTR: z.number(),
  CPC: z.number(),
  CVR: z.number(),
  CPA: z.number(),
  ROAS: z.number(),
});

const requestSchema = z.object({
  medium: z.string(),
  rows: z.array(rowSchema),
});

export const action = async ({ context, request }: Route.ActionArgs) => {
  if (request.method !== "POST") {
    return Response.json({ success: false, error: "Method not allowed" }, { status: 405 });
  }

  const authHeader = request.headers.get("Authorization");
  const expectedToken = context.cloudflare.env.AUTH_TOKEN;

  if (!authHeader || authHeader !== `Bearer ${expectedToken}`) {
    return Response.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { medium, rows } = requestSchema.parse(body);
    const { db } = context;

    let upsertedCreatives = 0;
    let insertedMetrics = 0;

    for (const row of rows) {
      const crId = row["広告名"];

      const existing = await db
        .select({ crId: creatives.crId })
        .from(creatives)
        .where(eq(creatives.crId, crId))
        .limit(1);

      if (existing.length === 0) {
        await db.insert(creatives).values({
          crId,
          crName: row["タイトル"] || "-",
          mediaType: "image",
          dataSource: row["アカウント名"],
          campaign: row["キャンペーン"],
          adGroup: row["グループ"],
          deliveryTarget: row["配信先"],
          imageUrl: row["CR"],
          deliveryStartDate: row["開始日"],
          deliveryEndDate: row["終了日"],
          medium,
        });
      } else {
        await db
          .update(creatives)
          .set({
            crName: row["タイトル"] || "-",
            dataSource: row["アカウント名"],
            campaign: row["キャンペーン"],
            adGroup: row["グループ"],
            deliveryTarget: row["配信先"],
            imageUrl: row["CR"],
            deliveryStartDate: row["開始日"],
            deliveryEndDate: row["終了日"],
            medium,
          })
          .where(eq(creatives.crId, crId));
      }
      upsertedCreatives++;

      await db.insert(crMetrics).values({
        crId,
        metricsDate: row["開始日"],
        imp: row["imp"],
        click: row["click"],
        cv: row["CV"],
        cost: row["広告費"],
        ctr: row["CTR"],
        cpc: row["CPC"],
        cvr: row["CVR"],
        cpa: row["CPA"],
        roas: row["ROAS"],
      });
      insertedMetrics++;
    }

    return Response.json({
      success: true,
      upsertedCreatives,
      insertedMetrics,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return Response.json(
        { success: false, error: "Validation failed", details: error.errors },
        { status: 400 }
      );
    }
    const message = error instanceof Error ? error.message : "Unknown error";
    return Response.json({ success: false, error: message }, { status: 500 });
  }
};
