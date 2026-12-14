export type Page<T> = {
  items: T[];
  page: number;
  limit: number;
  total: number;
};

// Không dựa vào `total`: backend trả total = 0 từ trang 2 trở đi.
// Trang trả về ít hơn `limit` nghĩa là đã hết dữ liệu.
export function hasNextPage(page: Page<unknown>): boolean {
  return page.items.length >= page.limit;
}
