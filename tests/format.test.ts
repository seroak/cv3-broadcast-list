import { describe, expect, test } from "vitest";
import { formatBroadcastTime } from "../src/lib/ecomm/format";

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
