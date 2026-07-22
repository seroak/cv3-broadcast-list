import { describe, expect, test } from "vitest";
import { PERIOD, PERIOD_OPTIONS, toBroadcastFilters } from "../src/lib/ecomm/filters";

describe("PERIOD", () => {
  test("실시간부터 특정일자까지 0~5 값을 상수로 노출한다", () => {
    expect(PERIOD.REALTIME).toBe(0);
    expect(PERIOD.DAY).toBe(1);
    expect(PERIOD.THREE_DAY).toBe(2);
    expect(PERIOD.WEEK).toBe(3);
    expect(PERIOD.MONTH).toBe(4);
    expect(PERIOD.SPECIFIC_DATE).toBe(5);
  });
});

describe("PERIOD_OPTIONS", () => {
  test("라디오 버튼용 5개 옵션(실시간~1개월)을 순서대로 담는다 — 특정일자는 캘린더가 담당해 제외", () => {
    expect(PERIOD_OPTIONS).toEqual([
      { value: PERIOD.REALTIME, label: "실시간" },
      { value: PERIOD.DAY, label: "24시간" },
      { value: PERIOD.THREE_DAY, label: "72시간" },
      { value: PERIOD.WEEK, label: "1주일" },
      { value: PERIOD.MONTH, label: "1개월" },
    ]);
  });
});

describe("toBroadcastFilters", () => {
  test("date가 없으면 period를 그대로 쓰고 cid/date는 null이다", () => {
    expect(toBroadcastFilters({ period: PERIOD.WEEK, date: null, topCid: null, leafCid: null })).toEqual({
      period: PERIOD.WEEK,
      cid: null,
      date: null,
    });
  });

  test("date가 있으면 period 선택과 무관하게 SPECIFIC_DATE(5)로 강제하고 date를 API 포맷으로 변환한다", () => {
    expect(
      toBroadcastFilters({ period: PERIOD.WEEK, date: "2026-07-15", topCid: null, leafCid: null }),
    ).toEqual({
      period: PERIOD.SPECIFIC_DATE,
      cid: null,
      date: "260715",
    });
  });

  test("leafCid가 있으면 topCid보다 우선한다", () => {
    expect(
      toBroadcastFilters({ period: PERIOD.REALTIME, date: null, topCid: 50000006, leafCid: 50000023 }),
    ).toEqual({
      period: PERIOD.REALTIME,
      cid: 50000023,
      date: null,
    });
  });

  test("leafCid가 없고 topCid만 있으면 topCid를 쓴다", () => {
    expect(
      toBroadcastFilters({ period: PERIOD.REALTIME, date: null, topCid: 50000006, leafCid: null }),
    ).toEqual({
      period: PERIOD.REALTIME,
      cid: 50000006,
      date: null,
    });
  });

  test("topCid/leafCid 둘 다 없으면 cid는 null이다", () => {
    expect(
      toBroadcastFilters({ period: PERIOD.REALTIME, date: null, topCid: null, leafCid: null }),
    ).toEqual({
      period: PERIOD.REALTIME,
      cid: null,
      date: null,
    });
  });
});
