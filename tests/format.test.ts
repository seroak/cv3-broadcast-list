import { describe, expect, test } from "vitest";
import { formatBroadcastTime, toApiDateParam } from "../src/lib/ecomm/format";

describe("formatBroadcastTime", () => {
  test("lb 포맷(YYMMDDHHmm, 10자리)을 '26.07.21 (화) 17:58' 형태로 변환한다", () => {
    expect(formatBroadcastTime("2607211758")).toBe("26.07.21 (화) 17:58");
  });

  test("hs 포맷(YYYYMMDDHHmm, 12자리)을 동일한 형태로 변환한다", () => {
    expect(formatBroadcastTime("202607211830")).toBe("26.07.21 (화) 18:30");
  });

  test("요일이 다른 날짜도 올바르게 계산한다 (2026-07-25는 토요일)", () => {
    expect(formatBroadcastTime("2607250900")).toBe("26.07.25 (토) 09:00");
  });
});

describe("toApiDateParam", () => {
  test("<input type=date> 값('YYYY-MM-DD')을 API용 'YYMMDD'로 변환한다", () => {
    expect(toApiDateParam("2026-07-15")).toBe("260715");
  });

  test("연도 앞 두 자리를 잘라내고 월/일은 그대로 유지한다", () => {
    expect(toApiDateParam("2025-01-05")).toBe("250105");
  });
});
