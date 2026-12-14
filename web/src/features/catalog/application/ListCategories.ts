import type { CatalogRepository } from '../domain/CatalogRepository';
import type { Category } from '../domain/Category';

export class ListCategories {
  private readonly catalog: CatalogRepository;

  constructor(catalog: CatalogRepository) {
    this.catalog = catalog;
  }

  execute(): Promise<Category[]> {
    return this.catalog.listCategories();
  }
}
