import type { BroadcastType } from "../../../lib/ecomm/client";
import { getLeafCategories, getTopCategories } from "../../../lib/ecomm/categories";
import { TypeToggle } from "./TypeToggle";

interface FilterBarProps {
  type: BroadcastType;
  onTypeChange: (type: BroadcastType) => void;
  period: number;
  onPeriodChange: (period: number) => void;
  date: string | null;
  onDateChange: (date: string | null) => void;
  topCid: number | null;
  onTopCidChange: (cid: number | null) => void;
  leafCid: number | null;
  onLeafCidChange: (cid: number | null) => void;
}

const PERIOD_OPTIONS = [
  { value: 0, label: "실시간" },
  { value: 1, label: "24시간" },
  { value: 2, label: "72시간" },
  { value: 3, label: "1주일" },
  { value: 4, label: "1개월" },
] as const;

/** <select>는 문자열 value만 다루므로, cid(number|null)를 문자열로 왕복 변환한다. */
const NONE_VALUE = "";
const cidToValue = (cid: number | null) => (cid === null ? NONE_VALUE : String(cid));
const valueToCid = (value: string) => (value === NONE_VALUE ? null : Number(value));

/**
 * 실사이트 랭킹 섹션의 필터 바 재현.
 * 유형(라방/홈쇼핑)·기간·특정일자·카테고리 모두 실제로 동작한다 — ranking/list(_hs) API가
 * 지원하는 period/cid/date 파라미터를 그대로 전달한다(자세한 계약은 CLAUDE.md 참고).
 */
export function FilterBar({
  type,
  onTypeChange,
  period,
  onPeriodChange,
  date,
  onDateChange,
  topCid,
  onTopCidChange,
  leafCid,
  onLeafCidChange,
}: FilterBarProps) {
  const topCategories = getTopCategories();
  const leafCategories = topCid === null ? [] : getLeafCategories(topCid);

  return (
    <div className="filter-bar" data-testid="filter-bar">
      <div className="filter-bar__row">
        <div className="filter-bar__group">
          <span className="filter-bar__label">유형</span>
          <TypeToggle value={type} onChange={onTypeChange} />
        </div>
        <div className="filter-bar__divider" />
        <div className="filter-bar__group">
          <span className="filter-bar__label">카테고리</span>
          <select
            className="filter-bar__select"
            data-testid="category-top-select"
            value={cidToValue(topCid)}
            onChange={(e) => onTopCidChange(valueToCid(e.target.value))}
          >
            <option value={NONE_VALUE}>전체</option>
            {topCategories.map((cat) => (
              <option key={cat.cid} value={cat.cid}>
                {cat.name}
              </option>
            ))}
          </select>
          <select
            className="filter-bar__select"
            data-testid="category-leaf-select"
            value={cidToValue(leafCid)}
            onChange={(e) => onLeafCidChange(valueToCid(e.target.value))}
            disabled={topCid === null}
          >
            <option value={NONE_VALUE}>카테고리</option>
            {leafCategories.map((cat) => (
              <option key={cat.cid} value={cat.cid}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="filter-bar__row">
        <div className="filter-bar__group">
          <span className="filter-bar__label">기간</span>
          <ul className="filter-bar__periods">
            {PERIOD_OPTIONS.map((option) => (
              <li key={option.value}>
                <label className="filter-bar__radio">
                  <input
                    type="radio"
                    name="period"
                    data-testid={`period-${option.value}`}
                    checked={date === null && period === option.value}
                    onChange={() => onPeriodChange(option.value)}
                  />
                  <span>{option.label}</span>
                </label>
              </li>
            ))}
            <li>
              <input
                type="date"
                className="filter-bar__date-input"
                data-testid="date-input"
                value={date ?? ""}
                onChange={(e) => onDateChange(e.target.value || null)}
              />
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
