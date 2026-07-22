export interface CalendarCell {
  date: Date;
  day: number;
  inCurrentMonth: boolean;
  isToday: boolean;
  /** 오늘보다 미래 — 실사이트는 이런 날짜를 숨기고 선택 불가 처리한다. */
  isFuture: boolean;
}

function isSameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

/**
 * viewYear/viewMonth(1-12) 달의 6행 x 7열(일~토) 캘린더 그리드를 만든다.
 * 실사이트 실측: 숨김/선택불가 규칙은 "오늘보다 미래인가" 하나로 통일된다 —
 * 이번 달의 아직 안 온 날짜도, 다음 달로 넘어가는 스필오버 날짜도 전부 미래이기 때문.
 */
export function buildCalendarGrid(viewYear: number, viewMonth: number, today: Date): CalendarCell[][] {
  const firstOfMonth = new Date(viewYear, viewMonth - 1, 1);
  const startOffset = firstOfMonth.getDay(); // 0=일요일
  const gridStart = new Date(viewYear, viewMonth - 1, 1 - startOffset);
  const todayStartTime = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();

  const cells: CalendarCell[] = [];
  for (let i = 0; i < 42; i++) {
    const date = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i);
    cells.push({
      date,
      day: date.getDate(),
      inCurrentMonth: date.getMonth() === viewMonth - 1 && date.getFullYear() === viewYear,
      isToday: isSameDay(date, today),
      isFuture: date.getTime() > todayStartTime,
    });
  }

  const grid: CalendarCell[][] = [];
  for (let row = 0; row < 6; row++) {
    grid.push(cells.slice(row * 7, row * 7 + 7));
  }
  return grid;
}
