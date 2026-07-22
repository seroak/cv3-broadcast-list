/** 일~토 한글 요일 라벨. Calendar 컴포넌트의 요일 헤더에서도 재사용한다. */
export const WEEKDAYS_KO = ["일", "월", "화", "수", "목", "금", "토"] as const;

/**
 * lb는 YYMMDDHHmm(10자리), hs는 YYYYMMDDHHmm(12자리)로 방송 시작 시각을 준다.
 * 뒤 8자리(MMDDHHmm)는 공통이므로 그 앞부분만 연도로 해석하면 두 포맷을 함께 다룰 수 있다.
 */
function parseBroadcastDateTime(raw: string): Date {
  const digits = raw.trim();
  const yearDigits = digits.slice(0, digits.length - 8);
  const rest = digits.slice(digits.length - 8);

  const year = yearDigits.length === 2 ? 2000 + Number(yearDigits) : Number(yearDigits);
  const month = Number(rest.slice(0, 2));
  const day = Number(rest.slice(2, 4));
  const hour = Number(rest.slice(4, 6));
  const minute = Number(rest.slice(6, 8));

  return new Date(year, month - 1, day, hour, minute);
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

/** "26.07.21 (화) 17:58" 형태로 변환한다. */
export function formatBroadcastTime(raw: string): string {
  const date = parseBroadcastDateTime(raw);
  const yy = pad2(date.getFullYear() % 100);
  const mm = pad2(date.getMonth() + 1);
  const dd = pad2(date.getDate());
  const weekday = WEEKDAYS_KO[date.getDay()];
  const hh = pad2(date.getHours());
  const min = pad2(date.getMinutes());

  return `${yy}.${mm}.${dd} (${weekday}) ${hh}:${min}`;
}

/** <input type="date"> 값("YYYY-MM-DD")을 ranking API의 date 파라미터("YYMMDD")로 변환한다. */
export function toApiDateParam(inputValue: string): string {
  const [year, month, day] = inputValue.split("-");
  return `${year.slice(2)}${month}${day}`;
}

/** "YYYY-MM-DD" → 실사이트 특정일자 표시 형식 "YYYY.MM.DD". */
export function formatCalendarDisplayValue(inputValue: string): string {
  return inputValue.replaceAll("-", ".");
}

/** Date → "YYYY-MM-DD" (캘린더에서 날짜를 고른 뒤 상위 상태에 전달할 값). */
export function toIsoDateString(date: Date): string {
  const yyyy = date.getFullYear();
  const mm = pad2(date.getMonth() + 1);
  const dd = pad2(date.getDate());
  return `${yyyy}-${mm}-${dd}`;
}
