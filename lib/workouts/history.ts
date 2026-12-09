export type Dated = { date: Date };

/**
 * One page of two date-sorted (newest first) sources merged by date. Each source must
 * hold at least its first `page × pageSize` items.
 */
export function mergeHistory<A extends Dated, B extends Dated>(
  a: readonly A[],
  b: readonly B[],
  page: number,
  pageSize: number,
): { items: (A | B)[]; hasMore: boolean } {
  const merged = [...a, ...b].sort(
    (x, y) => y.date.getTime() - x.date.getTime(),
  );
  const start = (page - 1) * pageSize;
  return {
    items: merged.slice(start, start + pageSize),
    hasMore: merged.length > start + pageSize,
  };
}
