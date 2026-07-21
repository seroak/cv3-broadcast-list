import { describe, expect, test } from "vitest";
import { normalizeLiveBroadcast, normalizeHomeShoppingBroadcast } from "../src/lib/ecomm/normalize";

describe("normalizeLiveBroadcast", () => {
  test("lb 원본을 공통 Broadcast로 정규화한다 (분류는 cid를 최상위 이름으로 해석)", () => {
    const raw = {
      objectID: "795478d6afd96e263e9af8359df29b2b",
      platform_id: "naver",
      datetime_start: "2607211758",
      product_cnt: 14,
      visit_cnt: null,
      sales_cnt: null,
      sales_amt: null,
      title: "슈퍼적립 라이브 최대 34%",
      cid: 50000178,
    };

    expect(normalizeLiveBroadcast(raw)).toEqual({
      id: "795478d6afd96e263e9af8359df29b2b",
      title: "슈퍼적립 라이브 최대 34%",
      category: "패션잡화",
      time: "26.07.21 (화) 17:58",
      viewCount: null,
      salesCount: null,
      salesAmount: null,
      productCount: 14,
      platformName: "네이버쇼핑LIVE",
      adChannels: [],
    });
  });

  test("ad_channel이 있으면 그대로 adChannels에 담는다", () => {
    const raw = {
      objectID: "x",
      platform_id: "naver",
      datetime_start: "2607211758",
      product_cnt: 1,
      visit_cnt: null,
      sales_cnt: null,
      sales_amt: null,
      title: "제목",
      cid: 50000006,
      ad_channel: ["toss", "cshwk_money"],
    };

    expect(normalizeLiveBroadcast(raw).adChannels).toEqual(["toss", "cshwk_money"]);
  });

  test("트리에 없는 cid는 분류명을 '기타'로 대체한다", () => {
    const raw = {
      objectID: "x",
      platform_id: "naver",
      datetime_start: "2607211758",
      product_cnt: 1,
      visit_cnt: null,
      sales_cnt: null,
      sales_amt: null,
      title: "제목",
      cid: 999999999,
    };

    expect(normalizeLiveBroadcast(raw).category).toBe("기타");
  });

  test("매핑에 없는 platform_id는 배지를 표시하지 않는다 (추측 금지)", () => {
    const raw = {
      objectID: "x",
      platform_id: "unknown_platform",
      datetime_start: "2607211758",
      product_cnt: 1,
      visit_cnt: null,
      sales_cnt: null,
      sales_amt: null,
      title: "제목",
      cid: 50000006,
    };

    expect(normalizeLiveBroadcast(raw).platformName).toBeNull();
  });
});

describe("normalizeHomeShoppingBroadcast", () => {
  test("hs 원본을 공통 Broadcast로 정규화한다 (분류는 cat.cat_name 그대로 사용)", () => {
    const raw = {
      hsshow_id: "ed703adf6e14e14e2162ea429490e04f",
      platform_id: "hs_hmall",
      platform_name: "현대홈쇼핑",
      hsshow_title: "[마니커에프앤지]버팔로윙봉 시그니처 통날개구이 8팩",
      hsshow_datetime_start: "202607211830",
      hsshow_datetime_end: "202607211930",
      hsshow_url_live: "https://www.hmall.com/pd/pda/itemPtc?slitmCd=2251289481",
      item_cnt: 1,
      cid: 50000145,
      sales_cnt: null,
      sales_amt: null,
      cat: { cid: 50000006, cat_name: "식품" },
      visit_cnt: null,
    };

    expect(normalizeHomeShoppingBroadcast(raw)).toEqual({
      id: "ed703adf6e14e14e2162ea429490e04f",
      title: "[마니커에프앤지]버팔로윙봉 시그니처 통날개구이 8팩",
      category: "식품",
      time: "26.07.21 (화) 18:30",
      viewCount: null,
      salesCount: null,
      salesAmount: null,
      productCount: 1,
      platformName: "현대홈쇼핑",
      adChannels: [],
    });
  });

  test("ad_channel이 있으면 그대로 adChannels에 담는다 (hs도 드물게 가짐)", () => {
    const raw = {
      hsshow_id: "x",
      platform_id: "hs_hmall",
      platform_name: "현대홈쇼핑",
      hsshow_title: "제목",
      hsshow_datetime_start: "202607211830",
      hsshow_datetime_end: "202607211930",
      hsshow_url_live: null,
      item_cnt: 1,
      cid: 50000145,
      sales_cnt: null,
      sales_amt: null,
      cat: { cid: 50000006, cat_name: "식품" },
      visit_cnt: null,
      ad_channel: ["laplus"],
    };

    expect(normalizeHomeShoppingBroadcast(raw).adChannels).toEqual(["laplus"]);
  });
});
