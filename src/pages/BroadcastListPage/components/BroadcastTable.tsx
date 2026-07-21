import type { Broadcast } from "../../../lib/ecomm/normalize";

interface BroadcastTableProps {
  broadcasts: Broadcast[];
}

function renderMetric(value: number | null): string {
  return value === null ? "🔒 로그인" : value.toLocaleString("ko-KR");
}

/** "26.07.21 (화) 17:58" → ["26.07.21 (화)", "17:58"] (마지막 공백 기준 분리) */
function splitTime(time: string): [string, string] {
  const idx = time.lastIndexOf(" ");
  return [time.slice(0, idx), time.slice(idx + 1)];
}

export function BroadcastTable({ broadcasts }: BroadcastTableProps) {
  return (
    <table className="broadcast-table" data-testid="broadcast-table">
      <thead>
        <tr>
          <th className="broadcast-table__rank-col" aria-label="순위" />
          <th className="broadcast-table__title-col">방송정보</th>
          <th>분류</th>
          <th>방송시간</th>
          <th>조회수/시청률</th>
          <th>판매량</th>
          <th>매출액</th>
          <th>상품수</th>
        </tr>
      </thead>
      <tbody>
        {broadcasts.length === 0 && (
          <tr>
            <td colSpan={8} className="broadcast-table__empty" data-testid="broadcast-empty">
              조건에 맞는 방송이 없습니다
            </td>
          </tr>
        )}
        {broadcasts.map((broadcast, index) => {
          const [datePart, timePart] = splitTime(broadcast.time);
          return (
            <tr key={broadcast.id}>
              <td className="broadcast-table__rank">{index + 1}</td>
              <td className="broadcast-table__title-cell">
                <span className="broadcast-table__title">{broadcast.title}</span>
                {broadcast.platformName && (
                  <span className="broadcast-table__platform">{broadcast.platformName}</span>
                )}
              </td>
              <td className="broadcast-table__category">{broadcast.category}</td>
              <td className="broadcast-table__time">
                <span>{datePart}</span>
                <span>{timePart}</span>
              </td>
              <td className="broadcast-table__metric">{renderMetric(broadcast.viewCount)}</td>
              <td className="broadcast-table__metric">{renderMetric(broadcast.salesCount)}</td>
              <td className="broadcast-table__metric">{renderMetric(broadcast.salesAmount)}</td>
              <td className="broadcast-table__count">
                {broadcast.productCount.toLocaleString("ko-KR")}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
