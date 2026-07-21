import { useState } from "react";
import type { BroadcastType } from "../../lib/ecomm/client";
import { useBroadcastListQuery } from "./hooks/useBroadcastListQuery";
import { FilterBar } from "./components/FilterBar";
import { BroadcastTable } from "./components/BroadcastTable";

export function BroadcastListPage() {
  const [type, setType] = useState<BroadcastType>("lb");
  const { broadcasts, isLoading, error } = useBroadcastListQuery(type);

  return (
    <main className="ranking-section">
      <h2 className="ranking-section__heading">방송 유형을 선택하고 랭킹을 확인해보세요</h2>
      <FilterBar type={type} onTypeChange={setType} />
      {isLoading && <p data-testid="broadcast-loading">불러오는 중...</p>}
      {error && <p data-testid="broadcast-error">데이터를 불러오지 못했습니다.</p>}
      {!isLoading && !error && <BroadcastTable broadcasts={broadcasts} />}
    </main>
  );
}
