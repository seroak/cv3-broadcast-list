import { useState } from "react";
import type { BroadcastType } from "../../lib/ecomm/client";
import { useBroadcastListQuery } from "./hooks/useBroadcastListQuery";
import { TypeToggle } from "./components/TypeToggle";
import { BroadcastTable } from "./components/BroadcastTable";

export function BroadcastListPage() {
  const [type, setType] = useState<BroadcastType>("lb");
  const { broadcasts, isLoading, error } = useBroadcastListQuery(type);

  return (
    <div>
      <TypeToggle value={type} onChange={setType} />
      {isLoading && <p data-testid="broadcast-loading">불러오는 중...</p>}
      {error && <p data-testid="broadcast-error">데이터를 불러오지 못했습니다.</p>}
      {!isLoading && !error && <BroadcastTable broadcasts={broadcasts} />}
    </div>
  );
}
