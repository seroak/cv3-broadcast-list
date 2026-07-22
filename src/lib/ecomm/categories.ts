import { CATEGORY_TREE } from "./category-tree";

/** 리프(또는 임의) cid에서 pid를 따라 최상위 분류명을 찾는다. */
export function resolveTopCategoryName(cid: number): string | undefined {
  let current = CATEGORY_TREE[cid];
  if (!current) return undefined;

  while (current.pid !== null) {
    const parent = CATEGORY_TREE[current.pid];
    if (!parent) return current.name;
    current = parent;
  }
  return current.name;
}

export interface CategoryOption {
  cid: number;
  name: string;
}

/** 필터 바 첫 번째 드롭다운(분류)에 쓰이는 최상위 카테고리 목록. */
export function getTopCategories(): CategoryOption[] {
  return Object.entries(CATEGORY_TREE)
    .filter(([, node]) => node.pid === null)
    .map(([cid, node]) => ({ cid: Number(cid), name: node.name }));
}

/** 필터 바 두 번째 드롭다운(카테고리)에 쓰이는, 주어진 최상위 cid의 리프 목록. */
export function getLeafCategories(topCid: number): CategoryOption[] {
  return Object.entries(CATEGORY_TREE)
    .filter(([, node]) => node.pid === topCid)
    .map(([cid, node]) => ({ cid: Number(cid), name: node.name }));
}
