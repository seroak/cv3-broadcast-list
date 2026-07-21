/**
 * lb(라이브방송) platform_id → 표시명 매핑.
 * 출처: live.ecomm-data.com 편성표(/schedule/lb) __NEXT_DATA__의
 * platform_id/platform_name 쌍에서 실측 추출 (2026-07-21, 17개).
 * 매핑에 없는 platform_id는 추측하지 않고 배지를 표시하지 않는다.
 * (hs는 응답에 platform_name이 이미 포함되어 이 매핑이 필요 없음)
 */
export const LB_PLATFORM_NAMES: Record<string, string> = {
  grip: "그립",
  naver: "네이버쇼핑LIVE",
  hmall: "현대Hmall 쇼라",
  gsshop: "지에스샵 샤피라이브",
  lotteimall: "롯데홈쇼핑 엘라이브",
  cjonstyle: "CJ온스타일",
  coupang: "쿠팡라이브",
  kakao: "카카오쇼핑LIVE",
  ssg_live: "신세계쇼핑라이브",
  live11: "11번가 라이브11",
  gongyoung: "공영라방",
  gmarket: "G라이브",
  nsmall: "NS홈쇼핑 엔라방",
  skstoa: "SK스토아",
  ssg: "쓱라이브",
  himart: "롯데하이마트",
  olive: "올리브영",
};
