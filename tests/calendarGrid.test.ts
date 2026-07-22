import { describe, expect, test } from "vitest";
import { buildCalendarGrid } from "../src/lib/ecomm/calendarGrid";

describe("buildCalendarGrid", () => {
  const today = new Date(2026, 6, 22); // 2026-07-22 (실사이트 실측 기준일)

  test("6행 x 7열 그리드를 반환한다", () => {
    const grid = buildCalendarGrid(2026, 7, today);
    expect(grid).toHaveLength(6);
    grid.forEach((row) => expect(row).toHaveLength(7));
  });

  test("첫 행은 이전 달(6월) 말일로 채워지고 inCurrentMonth=false다 (2026.07.01은 수요일)", () => {
    const grid = buildCalendarGrid(2026, 7, today);
    const firstRow = grid[0];
    expect(firstRow.map((c) => c.day)).toEqual([28, 29, 30, 1, 2, 3, 4]);
    expect(firstRow.map((c) => c.inCurrentMonth)).toEqual([
      false,
      false,
      false,
      true,
      true,
      true,
      true,
    ]);
  });

  test("오늘(22일)만 isToday=true이고 나머지는 false다", () => {
    const grid = buildCalendarGrid(2026, 7, today);
    const flat = grid.flat();
    const todayCells = flat.filter((c) => c.isToday);
    expect(todayCells).toHaveLength(1);
    expect(todayCells[0].day).toBe(22);
    expect(todayCells[0].inCurrentMonth).toBe(true);
  });

  test("오늘보다 미래인 날짜는 isFuture=true다 (이번 달 23일 이후 + 다음 달 스필오버 전부)", () => {
    const grid = buildCalendarGrid(2026, 7, today);
    const flat = grid.flat();

    const july23 = flat.find((c) => c.inCurrentMonth && c.day === 23);
    expect(july23?.isFuture).toBe(true);

    const july21 = flat.find((c) => c.inCurrentMonth && c.day === 21);
    expect(july21?.isFuture).toBe(false);

    // 마지막 행은 8월 스필오버(2~8일) — 전부 미래
    const lastRow = grid[5];
    expect(lastRow.every((c) => c.isFuture)).toBe(true);
  });

  test("이전 달(6월) 스필오버는 미래가 아니라 과거라 isFuture=false다", () => {
    const grid = buildCalendarGrid(2026, 7, today);
    const june28 = grid[0][0];
    expect(june28.day).toBe(28);
    expect(june28.inCurrentMonth).toBe(false);
    expect(june28.isFuture).toBe(false);
  });

  test("2월(윤년) 그리드도 정상 생성한다", () => {
    const grid = buildCalendarGrid(2024, 2, new Date(2024, 1, 10));
    const flat = grid.flat();
    const feb29 = flat.find((c) => c.inCurrentMonth && c.day === 29);
    expect(feb29).toBeDefined();
  });
});
