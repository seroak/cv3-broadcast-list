import { useState } from "react";
import { buildCalendarGrid } from "../../../lib/ecomm/calendarGrid";
import { formatCalendarDisplayValue, toIsoDateString } from "../../../lib/ecomm/format";

interface CalendarProps {
  /** "YYYY-MM-DD" | null */
  value: string | null;
  onChange: (value: string | null) => void;
}

const BASE_URL = import.meta.env.VITE_ECOMM_BASE_URL;
const DOW_LABELS = ["일", "월", "화", "수", "목", "금", "토"];

/**
 * 실사이트 특정일자 캘린더 재현. 실측 규칙(자세한 내용은 CLAUDE.md):
 * - 오늘보다 미래인 날짜(이번 달 미래일 + 다음 달 스필오버 포함)는 숨겨지고 선택 불가
 * - 이전 달 스필오버는 회색으로 표시되되 선택은 가능
 * - 날짜 클릭 즉시 선택 + 팝업 닫힘 ("확인" 버튼 없음 — 데스크톱 기준)
 * - "오늘" 버튼은 오늘 날짜로 즉시 이동+선택
 * - 다음 달 이동 화살표는 현재 보고 있는 달이 오늘이 속한 달 이상이면 비활성
 */
export function Calendar({ value, onChange }: CalendarProps) {
  const today = new Date();
  const [isOpen, setIsOpen] = useState(false);
  const [initYearStr, initMonthStr] = (value ?? "").split("-");
  const [viewYear, setViewYear] = useState(() => (value ? Number(initYearStr) : today.getFullYear()));
  const [viewMonth, setViewMonth] = useState(() => (value ? Number(initMonthStr) : today.getMonth() + 1));

  const grid = buildCalendarGrid(viewYear, viewMonth, today);
  const isViewingCurrentOrFutureMonth =
    viewYear > today.getFullYear() || (viewYear === today.getFullYear() && viewMonth >= today.getMonth() + 1);

  function selectDate(date: Date) {
    onChange(toIsoDateString(date));
    setIsOpen(false);
  }

  function goToday() {
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth() + 1);
    selectDate(today);
  }

  function goPrevMonth() {
    const prev = new Date(viewYear, viewMonth - 2, 1);
    setViewYear(prev.getFullYear());
    setViewMonth(prev.getMonth() + 1);
  }

  function goNextMonth() {
    if (isViewingCurrentOrFutureMonth) return;
    const next = new Date(viewYear, viewMonth, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth() + 1);
  }

  return (
    <div className="calendar">
      <button
        type="button"
        className="calendar__trigger"
        data-testid="date-input"
        onClick={() => setIsOpen((v) => !v)}
      >
        <span className={value ? undefined : "calendar__placeholder"}>
          {value ? formatCalendarDisplayValue(value) : "특정일자"}
        </span>
        <img src={`${BASE_URL}/__modules/Input/calendar_gray.svg`} alt="" />
      </button>

      {isOpen && (
        <div className="calendar__popup" data-testid="calendar-popup">
          <div className="calendar__head">
            <button type="button" className="calendar__arrow" aria-label="이전 달" onClick={goPrevMonth}>
              <img
                src={`${BASE_URL}/__modules/Input/arrow_down_gray.svg`}
                alt=""
                style={{ transform: "rotate(90deg)" }}
              />
            </button>
            <span className="calendar__title">
              {viewYear}년 {String(viewMonth).padStart(2, "0")}월
            </span>
            <button
              type="button"
              className="calendar__arrow"
              aria-label="다음 달"
              onClick={goNextMonth}
              disabled={isViewingCurrentOrFutureMonth}
              style={isViewingCurrentOrFutureMonth ? { visibility: "hidden" } : undefined}
            >
              <img
                src={`${BASE_URL}/__modules/Input/arrow_down_gray.svg`}
                alt=""
                style={{ transform: "rotate(-90deg)" }}
              />
            </button>
            <button type="button" className="calendar__today-btn" onClick={goToday}>
              오늘
            </button>
          </div>

          <ul className="calendar__dow">
            {DOW_LABELS.map((label, i) => (
              <li key={label} className={i === 0 ? "calendar__sun" : i === 6 ? "calendar__sat" : undefined}>
                {label}
              </li>
            ))}
          </ul>

          <div className="calendar__grid">
            {grid.map((row, rowIndex) => (
              <div className="calendar__row" key={rowIndex}>
                {row.map((cell) => (
                  <button
                    type="button"
                    key={toIsoDateString(cell.date)}
                    data-testid={cell.isToday ? "calendar-today-cell" : undefined}
                    className={[
                      "calendar__cell",
                      !cell.inCurrentMonth && "calendar__cell--other",
                      cell.isToday && "calendar__cell--today",
                      cell.isFuture && "calendar__cell--hidden",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    disabled={cell.isFuture}
                    onClick={() => selectDate(cell.date)}
                  >
                    {cell.day}
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
