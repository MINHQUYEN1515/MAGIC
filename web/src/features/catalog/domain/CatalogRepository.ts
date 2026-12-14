import type { Category } from './Category';
import type { Page } from './Page';
import type { Product } from './Product';

export type ProductQuery = {
  page: number;
  limit: number;
  search?: string; // tìm theo tên sản phẩm
  categoryId?: number;
};

export interface CatalogRepository {
  listProducts(query: ProductQuery): Promise<Page<Product>>;
  listCategories(): Promise<Category[]>;
}
