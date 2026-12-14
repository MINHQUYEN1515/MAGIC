import type { Category } from '../domain/Category';
import type { Page } from '../domain/Page';
import type { Product } from '../domain/Product';

// Khớp JSON của backend/internal/modules/product/model.go
export type ProductDto = {
  id: number;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  name: string;
  description: string;
  price: number;
  image_url: string[] | null;
  category_id: number;
};

// Khớp JSON của backend/internal/modules/category/model.go
export type CategoryDto = {
  id: number;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  name: string;
  image_url: string[] | null;
};

// Khớp backend/pkg/base.Page; Go trả "items": null khi không có dòng nào.
export type PageDto<T> = {
  items: T[] | null;
  page: number;
  limit: number;
  total: number;
};

export function toProduct(dto: ProductDto): Product {
  return {
    id: dto.id,
    name: dto.name,
    description: dto.description,
    price: dto.price,
    imageUrls: dto.image_url ?? [],
    categoryId: dto.category_id,
  };
}

export function toCategory(dto: CategoryDto): Category {
  return { id: dto.id, name: dto.name, imageUrls: dto.image_url ?? [] };
}

export function toPage<D, T>(dto: PageDto<D>, map: (item: D) => T): Page<T> {
  return { items: (dto.items ?? []).map(map), page: dto.page, limit: dto.limit, total: dto.total };
}
