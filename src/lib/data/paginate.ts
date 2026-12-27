export function paginate<T>(
  rows: T[],
  page: number,
  pageSize = 10,
): { rows: T[]; page: number; pageCount: number } {
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize))
  const current = Number.isFinite(page)
    ? Math.min(pageCount, Math.max(1, Math.trunc(page)))
    : 1
  const start = (current - 1) * pageSize
  return { rows: rows.slice(start, start + pageSize), page: current, pageCount }
}
