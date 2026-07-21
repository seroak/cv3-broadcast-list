import { useState } from "react";
import type { BroadcastType } from "../../lib/ecomm/client";
import { toApiDateParam } from "../../lib/ecomm/format";
import { useBroadcastListQuery } from "./hooks/useBroadcastListQuery";
import { FilterBar } from "./components/FilterBar";
import { BroadcastTable } from "./components/BroadcastTable";

export function BroadcastListPage() {
  const [type, setType] = useState<BroadcastType>("lb");
  const [period, setPeriod] = useState(0);
  const [date, setDate] = useState<string | null>(null); // <input type=date> 값("YYYY-MM-DD") | null
  const [topCid, setTopCid] = useState<number | null>(null);
  const [leafCid, setLeafCid] = useState<number | null>(null);

  // 날짜를 고르면 period=5(특정일자)로 취급하고 기간 라디오 선택은 해제된다(상호 배타).
  const filters = {
    period: date === null ? period : 5,
    cid: leafCid ?? topCid ?? null,
    date: date === null ? null : toApiDateParam(date),
  };

  const { broadcasts, isLoading, error } = useBroadcastListQuery(type, filters);

  function handlePeriodChange(next: number) {
    setPeriod(next);
    setDate(null);
  }

  function handleTopCidChange(next: number | null) {
    setTopCid(next);
    setLeafCid(null);
  }

  return (
    <main className="ranking-section">
      <h2 className="ranking-section__heading">방송 유형을 선택하고 랭킹을 확인해보세요</h2>
      <FilterBar
        type={type}
        onTypeChange={setType}
        period={period}
        onPeriodChange={handlePeriodChange}
        date={date}
        onDateChange={setDate}
        topCid={topCid}
        onTopCidChange={handleTopCidChange}
        leafCid={leafCid}
        onLeafCidChange={setLeafCid}
      />
      {isLoading && <p data-testid="broadcast-loading">불러오는 중...</p>}
      {error && <p data-testid="broadcast-error">데이터를 불러오지 못했습니다.</p>}
      {!isLoading && !error && <BroadcastTable broadcasts={broadcasts} />}
    </main>
  );
}
