import { test, expect } from "@playwright/test";
import lbFixture from "./fixtures/lb-response.json" with { type: "json" };
import hsFixture from "./fixtures/hs-response.json" with { type: "json" };
import lbPeriod1Fixture from "./fixtures/lb-response-period1.json" with { type: "json" };
import lbCategoryFixture from "./fixtures/lb-response-category.json" with { type: "json" };
import emptyFixture from "./fixtures/empty-response.json" with { type: "json" };

const LB_PATH = "**/api/ranking/list";
const HS_PATH = "**/api/ranking/list_hs";
const lbUnknownPlatformWithAdFixture = {
  ...lbPeriod1Fixture,
  list: [{ ...lbPeriod1Fixture.list[0], platform_id: "unknown_platform", ad_channel: ["toss"] }],
};

test.describe("방송 리스트 토글·필터", () => {
  test.beforeEach(async ({ page }) => {
    await page.route(LB_PATH, async (route) => {
      const body = JSON.parse(route.request().postData() ?? "{}");
      if (body.date) return route.fulfill({ json: emptyFixture });
      if (body.cid === 50000006) return route.fulfill({ json: lbCategoryFixture });
      if (body.period === 1) return route.fulfill({ json: lbPeriod1Fixture });
      if (body.period === 2) return route.fulfill({ json: lbUnknownPlatformWithAdFixture });
      return route.fulfill({ json: lbFixture });
    });
    await page.route(HS_PATH, async (route) => {
      await route.fulfill({ json: hsFixture });
    });
  });

  test("기본값(라이브 방송)은 상위 10개만 테이블에 렌더한다", async ({ page }) => {
    await page.goto("/");

    const rows = page.getByTestId("broadcast-table").locator("tbody tr");
    await expect(rows).toHaveCount(10);
    await expect(rows.first()).toContainText("슈퍼적립 라이브 최대 34%");
    await expect(rows.first()).toContainText("패션잡화");
    await expect(rows.first()).toContainText("🔒 로그인");
    // 순위 컬럼: 첫 행 1, 마지막 행 10
    await expect(rows.first().locator("td").first()).toHaveText("1");
    await expect(rows.last().locator("td").first()).toHaveText("10");
    // 플랫폼 배지: lb는 platform_id 매핑으로 표시 (naver → 네이버쇼핑LIVE)
    await expect(rows.first()).toContainText("네이버쇼핑LIVE");
    // ad_channel 아이콘: 값 그대로 아이콘 파일명(실사이트 정적 자산 핫링크)
    const icons = rows.first().getByTestId("ad-channel-icon");
    await expect(icons).toHaveCount(2);
    await expect(icons.nth(0)).toHaveAttribute("src", /\/icons\/toss\.png$/);
    await expect(icons.nth(1)).toHaveAttribute("src", /\/icons\/cshwk_money\.png$/);
  });

  test("홈쇼핑 탭을 누르면 hs 데이터로 전환되고 상위 10개만 보인다", async ({ page }) => {
    await page.goto("/");

    await page.getByTestId("type-toggle-hs").click();

    const rows = page.getByTestId("broadcast-table").locator("tbody tr");
    await expect(rows).toHaveCount(10);
    await expect(rows.first()).toContainText("버팔로윙봉 시그니처 통날개구이 8팩");
    await expect(rows.first()).toContainText("식품");
    // 플랫폼 배지: hs는 응답의 platform_name 그대로 표시
    await expect(rows.first()).toContainText("현대홈쇼핑");

    // 11번째 항목(초과분)은 렌더되지 않아야 한다
    await expect(page.getByText("테스트용 열한번째 방송")).toHaveCount(0);
  });

  test("라이브 → 홈쇼핑 → 라이브로 다시 전환해도 정상 동작한다", async ({ page }) => {
    await page.goto("/");

    await page.getByTestId("type-toggle-hs").click();
    await expect(page.getByTestId("broadcast-table").locator("tbody tr")).toHaveCount(10);

    await page.getByTestId("type-toggle-lb").click();
    const rows = page.getByTestId("broadcast-table").locator("tbody tr");
    await expect(rows).toHaveCount(10);
    await expect(rows.first()).toContainText("슈퍼적립 라이브 최대 34%");
  });

  test("유형 토글은 일반 버튼의 pressed 상태를 노출한다", async ({ page }) => {
    await page.goto("/");

    const liveButton = page.getByRole("button", { name: "라방" });
    const homeShoppingButton = page.getByRole("button", { name: "홈쇼핑" });
    await expect(liveButton).toHaveAttribute("aria-pressed", "true");
    await expect(homeShoppingButton).toHaveAttribute("aria-pressed", "false");

    await homeShoppingButton.click();

    await expect(liveButton).toHaveAttribute("aria-pressed", "false");
    await expect(homeShoppingButton).toHaveAttribute("aria-pressed", "true");
  });

  test("기간을 24시간으로 바꾸면 다른 데이터로 전환된다", async ({ page }) => {
    await page.goto("/");

    await page.getByTestId("period-1").check();

    const rows = page.getByTestId("broadcast-table").locator("tbody tr");
    await expect(rows).toHaveCount(1);
    await expect(rows.first()).toContainText("24시간 필터 전용 테스트 방송");
  });

  test("카테고리(식품)를 선택하면 다른 데이터로 전환된다", async ({ page }) => {
    await page.goto("/");

    await page.getByTestId("category-top-select").selectOption("50000006");

    const rows = page.getByTestId("broadcast-table").locator("tbody tr");
    await expect(rows).toHaveCount(1);
    await expect(rows.first()).toContainText("카테고리 필터 전용 테스트 방송");
  });

  test("카테고리 select는 각각의 접근 가능한 이름을 가진다", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByLabel("분류")).toBeVisible();
    await expect(page.getByLabel("세부 카테고리")).toBeDisabled();
  });

  test("플랫폼 배지를 알 수 없어도 광고 채널 아이콘은 표시한다", async ({ page }) => {
    await page.goto("/");

    await page.getByTestId("period-2").check();

    const row = page.getByTestId("broadcast-table").locator("tbody tr").first();
    await expect(row.getByTestId("ad-channel-icon")).toHaveCount(1);
    await expect(row.getByTestId("ad-channel-icon")).toHaveAttribute("src", /\/icons\/toss\.png$/);
    await expect(row.getByTestId("ad-channel-icon")).toHaveAttribute("alt", "toss 광고 채널");
  });

  test("캘린더에서 날짜를 고르면 기간 라디오가 모두 해제되고, 결과가 없으면 빈 상태를 보여준다", async ({
    page,
  }) => {
    await page.goto("/");

    await page.getByTestId("date-input").click();
    await page.getByTestId("calendar-today-cell").click();

    // 클릭 즉시 팝업이 닫히고 선택한 날짜가 트리거에 표시된다
    await expect(page.getByTestId("calendar-popup")).toHaveCount(0);
    for (const value of [0, 1, 2, 3, 4]) {
      await expect(page.getByTestId(`period-${value}`)).not.toBeChecked();
    }
    await expect(page.getByTestId("broadcast-empty")).toBeVisible();
    await expect(page.getByTestId("broadcast-empty")).toContainText("조건에 맞는 방송이 없습니다");
  });

  test("기간 라디오를 다시 선택하면 캘린더 선택이 초기화된다", async ({ page }) => {
    await page.goto("/");

    await page.getByTestId("date-input").click();
    await page.getByTestId("calendar-today-cell").click();
    await expect(page.getByTestId("broadcast-empty")).toBeVisible();

    await page.getByTestId("period-0").check();

    await expect(page.getByTestId("date-input")).toContainText("특정일자");
    await expect(page.getByTestId("broadcast-table").locator("tbody tr")).toHaveCount(10);
  });

  test("캘린더 팝업: 미래 날짜는 숨겨지고 이전 달 스필오버는 선택 가능하다", async ({ page }) => {
    await page.clock.setFixedTime(new Date("2026-07-22T12:00:00+09:00"));
    await page.goto("/");

    await page.getByTestId("date-input").click();
    const popup = page.getByTestId("calendar-popup");
    await expect(popup).toBeVisible();

    // 다음 달 이동 화살표는 이번 달을 보고 있을 때 visibility:hidden — 보이지 않는다(다음 달로 못 감)
    await expect(page.getByRole("button", { name: "다음 달" })).toBeHidden();

    // 오늘 셀은 존재하고 선택 가능하다
    await expect(page.getByTestId("calendar-today-cell")).toBeVisible();

    // 6월 뷰의 이전 달 스필오버(5월 31일)는 회색이지만 선택 가능하다
    await page.getByRole("button", { name: "이전 달" }).click();
    await expect(popup.locator(".calendar__title")).toHaveText("2026년 06월");
    const previousMonthSpillover = popup.locator(".calendar__cell--other").first();
    await expect(previousMonthSpillover).toHaveText("31");
    await expect(previousMonthSpillover).toBeEnabled();
    await previousMonthSpillover.click();

    await expect(popup).toHaveCount(0);
    await expect(page.getByTestId("date-input")).toContainText("2026.05.31");
  });
});
