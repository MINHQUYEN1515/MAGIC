import type { CatalogRepository, ProductQuery } from '../domain/CatalogRepository';
import type { Page } from '../domain/Page';
import type { Product } from '../domain/Product';

export const DEFAULT_PAGE_SIZE = 20;
const MAX_PAGE_SIZE = 100; // backend giới hạn limit ≤ 100
const MAX_SEARCH_LENGTH = 100;

export class ListProducts {
  private readonly catalog: CatalogRepository;

  constructor(catalog: CatalogRepository) {
    this.catalog = catalog;
  }

  // Tham số lấy từ URL nên có thể sai: làm tròn/kẹp về khoảng backend chấp nhận, bỏ từ khoá rỗng và mã danh mục sai.
  execute({ page = 1, limit = DEFAULT_PAGE_SIZE, search, categoryId }: Partial<ProductQuery> = {}): Promise<Page<Product>> {
    const keyword = search?.trim().replace(/\s+/g, ' ').slice(0, MAX_SEARCH_LENGTH);
    return this.catalog.listProducts({
      page: Math.max(1, Math.floor(page) || 1),
      limit: Math.min(MAX_PAGE_SIZE, Math.max(1, Math.floor(limit) || DEFAULT_PAGE_SIZE)),
      ...(keyword ? { search: keyword } : {}),
      ...(categoryId !== undefined && Number.isSafeInteger(categoryId) && categoryId > 0 ? { categoryId } : {}),
    });
  }
}
