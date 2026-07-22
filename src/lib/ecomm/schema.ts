import { z } from "zod";

/** POST /api/ranking/list 응답의 개별 항목 */
export const lbItemSchema = z.object({
  objectID: z.string(),
  platform_id: z.string(),
  datetime_start: z.string(),
  product_cnt: z.number(),
  visit_cnt: z.number().nullable(),
  sales_cnt: z.number().nullable(),
  sales_amt: z.number().nullable(),
  title: z.string(),
  cid: z.number(),
  /** 광고 제휴 채널. 호출 환경에 따라 없거나 null로 올 수 있다. */
  ad_channel: z.array(z.string()).nullish(),
});
export type LbItem = z.infer<typeof lbItemSchema>;

/** POST /api/ranking/list_hs 응답의 개별 항목 */
export const hsItemSchema = z.object({
  hsshow_id: z.string(),
  platform_id: z.string(),
  platform_name: z.string(),
  hsshow_title: z.string(),
  hsshow_datetime_start: z.string(),
  hsshow_datetime_end: z.string(),
  hsshow_url_live: z.string().nullable(),
  item_cnt: z.number(),
  cid: z.number(),
  sales_cnt: z.number().nullable(),
  sales_amt: z.number().nullable(),
  cat: z.object({ cid: z.number(), cat_name: z.string() }),
  visit_cnt: z.number().nullable(),
  /** 광고 제휴 채널. hs는 드물며 호출 환경에 따라 없거나 null로 올 수 있다. */
  ad_channel: z.array(z.string()).nullish(),
});
export type HsItem = z.infer<typeof hsItemSchema>;

export const lbListResponseSchema = z.object({
  list: z.array(lbItemSchema),
  mask: z.boolean(),
});

export const hsListResponseSchema = z.object({
  list: z.array(hsItemSchema),
  mask: z.boolean(),
});
