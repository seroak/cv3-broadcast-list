import type { HsItem, LbItem } from "./schema";
import { formatBroadcastTime } from "./format";
import { resolveTopCategoryName } from "./categories";
import { LB_PLATFORM_NAMES } from "./platforms";

const FALLBACK_CATEGORY = "기타";

/** 화면 렌더에 쓰이는 공통 방송 항목. lb/hs 필드명 차이는 여기서 흡수한다. */
export interface Broadcast {
  id: string;
  title: string;
  category: string;
  time: string;
  viewCount: number | null;
  salesCount: number | null;
  salesAmount: number | null;
  productCount: number;
  /** 제목 아래 표시되는 플랫폼 배지. 매핑에 없으면 null(미표시). */
  platformName: string | null;
  /** 광고 제휴 채널 코드 목록(토스·캐시워크 등). 아이콘 파일명이 이 값과 정확히 일치한다. */
  adChannels: string[];
}

export function normalizeLiveBroadcast(raw: LbItem): Broadcast {
  return {
    id: raw.objectID,
    title: raw.title,
    category: resolveTopCategoryName(raw.cid) ?? FALLBACK_CATEGORY,
    time: formatBroadcastTime(raw.datetime_start),
    viewCount: raw.visit_cnt,
    salesCount: raw.sales_cnt,
    salesAmount: raw.sales_amt,
    productCount: raw.product_cnt,
    platformName: LB_PLATFORM_NAMES[raw.platform_id] ?? null,
    adChannels: raw.ad_channel ?? [],
  };
}

export function normalizeHomeShoppingBroadcast(raw: HsItem): Broadcast {
  return {
    id: raw.hsshow_id,
    title: raw.hsshow_title,
    category: raw.cat.cat_name,
    time: formatBroadcastTime(raw.hsshow_datetime_start),
    viewCount: raw.visit_cnt,
    salesCount: raw.sales_cnt,
    salesAmount: raw.sales_amt,
    productCount: raw.item_cnt,
    platformName: raw.platform_name,
    adChannels: raw.ad_channel ?? [],
  };
}
