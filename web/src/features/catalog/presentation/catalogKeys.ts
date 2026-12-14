export const catalogKeys = {
  all: ['catalog'] as const,
  products: (filter: { search: string; categoryId?: number }) => [...catalogKeys.all, 'products', filter] as const,
  categories: () => [...catalogKeys.all, 'categories'] as const,
};
