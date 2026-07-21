import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "../../../queries/queryKeys";
import { fetchBroadcastList, type BroadcastFilters, type BroadcastType } from "../../../lib/ecomm/client";

const BASE_URL = import.meta.env.VITE_ECOMM_BASE_URL;

/** 이 페이지에서만 쓰는 쿼리라 페이지 로컬 hooks에 둔다 (query-placement 규칙). */
export function useBroadcastListQuery(type: BroadcastType, filters: BroadcastFilters) {
  const query = useQuery({
    queryKey: queryKeys.broadcastList(type, filters),
    queryFn: () => fetchBroadcastList(BASE_URL, type, filters),
  });

  return {
    broadcasts: query.data ?? [],
    isLoading: query.isLoading,
    error: query.error,
  };
}
