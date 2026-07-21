import type { Broadcast } from "../../../lib/ecomm/normalize";

interface BroadcastTableProps {
  broadcasts: Broadcast[];
}

function renderMetric(value: number | null): string {
  return value === null ? "🔒 로그인" : value.toLocaleString("ko-KR");
}

export function BroadcastTable({ broadcasts }: BroadcastTableProps) {
  return (
    <table data-testid="broadcast-table">
      <thead>
        <tr>
          <th>방송정보</th>
          <th>분류</th>
          <th>방송시간</th>
          <th>조회수/시청률</th>
          <th>판매량</th>
          <th>매출액</th>
          <th>상품수</th>
        </tr>
      </thead>
      <tbody>
        {broadcasts.map((broadcast) => (
          <tr key={broadcast.id}>
            <td>{broadcast.title}</td>
            <td>{broadcast.category}</td>
            <td>{broadcast.time}</td>
            <td>{renderMetric(broadcast.viewCount)}</td>
            <td>{renderMetric(broadcast.salesCount)}</td>
            <td>{renderMetric(broadcast.salesAmount)}</td>
            <td>{broadcast.productCount.toLocaleString("ko-KR")}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
