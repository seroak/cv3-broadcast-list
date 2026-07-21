import { describe, expect, test } from "vitest";
import { resolveTopCategoryName } from "../src/lib/ecomm/categories";

describe("resolveTopCategoryName", () => {
  test("리프 cid에서 pid를 타고 올라가 최상위 분류명을 찾는다", () => {
    // 50000023(건강식품)의 pid는 50000006(식품, 최상위)
    expect(resolveTopCategoryName(50000023)).toBe("식품");
  });

  test("이미 최상위 cid를 넘기면 그 이름을 그대로 반환한다", () => {
    expect(resolveTopCategoryName(50000007)).toBe("스포츠/레저");
  });

  test("트리에 없는 cid는 undefined를 반환한다", () => {
    expect(resolveTopCategoryName(999999999)).toBeUndefined();
  });
});
