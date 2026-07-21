import type { BroadcastType } from "../../../lib/ecomm/client";
import { TypeToggle } from "./TypeToggle";

interface FilterBarProps {
  type: BroadcastType;
  onTypeChange: (type: BroadcastType) => void;
}

const PERIOD_OPTIONS = ["실시간", "24시간", "72시간", "1주일", "1개월"] as const;

/**
 * 실사이트 랭킹 섹션의 필터 바 재현.
 * 유형(라방/홈쇼핑)만 실제 동작하며, 공구·카테고리·기간 필터는
 * 과제 API(assignment/list)가 파라미터를 지원하지 않아 시각적 재현만 한다(비활성).
 */
export function FilterBar({ type, onTypeChange }: FilterBarProps) {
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
          <select className="filter-bar__select" disabled>
            <option>분류</option>
          </select>
          <select className="filter-bar__select" disabled>
            <option>카테고리</option>
          </select>
        </div>
      </div>
      <div className="filter-bar__row">
        <div className="filter-bar__group">
          <span className="filter-bar__label">기간</span>
          <ul className="filter-bar__periods">
            {PERIOD_OPTIONS.map((period) => (
              <li key={period}>
                <label className="filter-bar__radio">
                  <input type="radio" name="period" checked={period === "실시간"} disabled readOnly />
                  <span>{period}</span>
                </label>
              </li>
            ))}
            <li>
              <button type="button" className="filter-bar__date-button" disabled>
                특정일자
              </button>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
