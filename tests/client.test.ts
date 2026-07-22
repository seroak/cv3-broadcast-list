import { afterEach, describe, expect, test, vi } from "vitest";
import { fetchBroadcastList } from "../src/lib/ecomm/client";

function makeLbItem(i: number) {
  return {
    objectID: `id-${i}`,
    platform_id: "naver",
    datetime_start: "2607211758",
    product_cnt: i,
    visit_cnt: null,
    sales_cnt: null,
    sales_amt: null,
    title: `title-${i}`,
    cid: 50000178,
  };
}

function makeHsItem(i: number) {
  return {
    hsshow_id: `hs-id-${i}`,
    platform_id: "hs_hmall",
    platform_name: "현대홈쇼핑",
    hsshow_title: `hs-title-${i}`,
    hsshow_datetime_start: "202607211830",
    hsshow_datetime_end: "202607211930",
    hsshow_url_live: null,
    item_cnt: i,
    cid: 50000145,
    sales_cnt: null,
    sales_amt: null,
    cat: { cid: 50000006, cat_name: "식품" },
    visit_cnt: null,
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("fetchBroadcastList", () => {
  test("원본 list가 10개보다 많아도 상위 10개만 정규화해서 반환한다", async () => {
    const rawList = Array.from({ length: 15 }, (_, i) => makeLbItem(i));
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        json: async () => ({ list: rawList, mask: true }),
      })),
    );

    const result = await fetchBroadcastList("https://example.com", "lb");

    expect(result).toHaveLength(10);
    expect(result[0].id).toBe("id-0");
  });

  test("lb는 /api/ranking/list를, hs는 /api/ranking/list_hs를 호출한다", async () => {
    const fetchMock = vi.fn(async () => ({
      ok: true,
      json: async () => ({ list: [], mask: true }),
    }));
    vi.stubGlobal("fetch", fetchMock);

    await fetchBroadcastList("https://example.com", "hs");

    expect(fetchMock).toHaveBeenCalledWith(
      "https://example.com/api/ranking/list_hs",
      expect.objectContaining({ method: "POST" }),
    );
  });

  test("필터 기본값(period=0, cid=null, date=null)을 요청 바디에 실어 보낸다", async () => {
    const fetchMock = vi.fn(async () => ({
      ok: true,
      json: async () => ({ list: [], mask: true }),
    }));
    vi.stubGlobal("fetch", fetchMock);

    await fetchBroadcastList("https://example.com", "lb");

    expect(fetchMock).toHaveBeenCalledWith(
      "https://example.com/api/ranking/list",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ period: 0, cid: null, date: null }),
      }),
    );
  });

  test("전달한 필터(period/cid/date)를 그대로 요청 바디에 실어 보낸다", async () => {
    const fetchMock = vi.fn(async () => ({
      ok: true,
      json: async () => ({ list: [], mask: true }),
    }));
    vi.stubGlobal("fetch", fetchMock);

    await fetchBroadcastList("https://example.com", "lb", {
      period: 5,
      cid: 50000006,
      date: "260715",
    });

    expect(fetchMock).toHaveBeenCalledWith(
      "https://example.com/api/ranking/list",
      expect.objectContaining({
        body: JSON.stringify({ period: 5, cid: 50000006, date: "260715" }),
      }),
    );
  });

  test("응답 구조가 스키마와 다르면 에러를 던진다", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        json: async () => ({ wrong: "shape" }),
      })),
    );

    await expect(fetchBroadcastList("https://example.com", "lb")).rejects.toThrow();
  });

  test("HTTP 오류 응답은 본문을 파싱하지 않고 상태 코드와 함께 거부한다", async () => {
    const jsonMock = vi.fn(async () => ({ list: [makeLbItem(0)], mask: true }));
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: false,
        status: 503,
        statusText: "Service Unavailable",
        json: jsonMock,
      })),
    );

    await expect(fetchBroadcastList("https://example.com", "lb")).rejects.toThrow(
      "랭킹 API 요청 실패: 503 Service Unavailable",
    );
    expect(jsonMock).not.toHaveBeenCalled();
  });

  test("lb 응답의 ad_channel이 null이면 광고 채널이 없는 것으로 정규화한다", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        json: async () => ({ list: [{ ...makeLbItem(0), ad_channel: null }], mask: true }),
      })),
    );

    const result = await fetchBroadcastList("https://example.com", "lb");

    expect(result[0].adChannels).toEqual([]);
  });

  test("hs 응답의 ad_channel이 null이면 광고 채널이 없는 것으로 정규화한다", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        json: async () => ({ list: [{ ...makeHsItem(0), ad_channel: null }], mask: true }),
      })),
    );

    const result = await fetchBroadcastList("https://example.com", "hs");

    expect(result[0].adChannels).toEqual([]);
  });
});
