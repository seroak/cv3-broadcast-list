import { test, expect } from "@playwright/test";
import lbFixture from "./fixtures/lb-response.json" with { type: "json" };
import hsFixture from "./fixtures/hs-response.json" with { type: "json" };

const API_PATH = "**/api/assignment/list";

test.describe("방송 리스트 토글", () => {
  test.beforeEach(async ({ page }) => {
    await page.route(API_PATH, async (route) => {
      const body = JSON.parse(route.request().postData() ?? "{}");
      const fixture = body.type === "hs" ? hsFixture : lbFixture;
      await route.fulfill({ json: fixture });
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
});
