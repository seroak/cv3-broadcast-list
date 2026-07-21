import { z } from "zod";

/** POST /api/assignment/list { type: "lb" } 응답의 개별 항목 */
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
  /** 광고 제휴 채널(토스·캐시워크·OK캐쉬백 등). 없는 항목이 대부분이라 optional. */
  ad_channel: z.array(z.string()).optional(),
});
export type LbItem = z.infer<typeof lbItemSchema>;

/** POST /api/assignment/list { type: "hs" } 응답의 개별 항목 */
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
  /** 광고 제휴 채널. hs는 드물게만 가짐. */
  ad_channel: z.array(z.string()).optional(),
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
