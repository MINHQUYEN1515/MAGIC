import type { ApiResponse } from '@/core/http/ApiResponse';
import type { HttpClient } from '@/core/http/HttpClient';
import type { CatalogRepository, ProductQuery } from '../domain/CatalogRepository';
import type { Category } from '../domain/Category';
import type { Page } from '../domain/Page';
import type { Product } from '../domain/Product';
import { toCategory, toPage, toProduct, type CategoryDto, type PageDto, type ProductDto } from './CatalogDto';

const MAX_LIMIT = 100;

export class CatalogApiRepository implements CatalogRepository {
  private readonly http: HttpClient;

  constructor(http: HttpClient) {
    this.http = http;
  }

  async listProducts({ page, limit, search, categoryId }: ProductQuery): Promise<Page<Product>> {
    const qs = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (search) qs.set('search', search);
    if (categoryId) qs.set('category_id', String(categoryId));
    const res = await this.http.get<ApiResponse<PageDto<ProductDto>>>(`/product/products?${qs}`);
    return toPage(res.response, toProduct);
  }

  // Chỉ để tra tên danh mục, nên lấy một trang tối đa.
  async listCategories(): Promise<Category[]> {
    const qs = new URLSearchParams({ page: '1', limit: String(MAX_LIMIT) });
    const res = await this.http.get<ApiResponse<PageDto<CategoryDto>>>(`/category/categories?${qs}`);
    return (res.response.items ?? []).map(toCategory);
  }
}
