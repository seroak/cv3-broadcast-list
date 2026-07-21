import { describe, expect, test } from "vitest";
import { getLeafCategories, getTopCategories, resolveTopCategoryName } from "../src/lib/ecomm/categories";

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

describe("getTopCategories", () => {
  test("pid가 null인 최상위 분류만 cid/name 쌍으로 반환한다", () => {
    const top = getTopCategories();
    expect(top).toContainEqual({ cid: 50000006, name: "식품" });
    expect(top).toContainEqual({ cid: 50000007, name: "스포츠/레저" });
    // 리프(pid != null)는 섞여 있으면 안 된다
    expect(top.find((c) => c.cid === 50000023)).toBeUndefined();
  });
});

describe("getLeafCategories", () => {
  test("주어진 최상위 cid의 리프만 cid/name 쌍으로 반환한다", () => {
    const leaves = getLeafCategories(50000006); // 식품
    expect(leaves).toContainEqual({ cid: 50000023, name: "건강식품" });
    // 다른 최상위(스포츠/레저) 리프는 섞이면 안 된다
    expect(leaves.some((c) => c.cid === 50000022)).toBe(false);
  });

  test("리프가 없는 최상위 cid는 빈 배열을 반환한다", () => {
    expect(getLeafCategories(999999999)).toEqual([]);
  });
});
