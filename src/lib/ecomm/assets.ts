const BASE_URL = import.meta.env.VITE_ECOMM_BASE_URL;

/**
 * 실사이트 정적 자산(아이콘 등)을 그대로 핫링크할 때 쓰는 URL 헬퍼.
 * ad_channel 아이콘, 캘린더 아이콘 등 표시 전용 컴포넌트가 이 경로 조립 규칙을 직접
 * 알 필요가 없도록 여기에 모은다.
 */
export function assetUrl(path: string): string {
  return `${BASE_URL}${path}`;
}
