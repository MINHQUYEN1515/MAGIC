import type { User } from '@/features/user/domain/User';
import type { TokenStore } from '@/features/auth/domain/TokenStore';
import type { Category } from '@/features/catalog/domain/Category';
import type { Page } from '@/features/catalog/domain/Page';
import type { Product } from '@/features/catalog/domain/Product';
import type { CartItem } from '@/features/cart/domain/Cart';
import { StorageCartStore } from '@/features/cart/infrastructure/StorageCartStore';
import type { KeyValueStorage } from '@/core/storage/KeyValueStorage';

export const aUser = (overrides: Partial<User> = {}): User => ({
  id: 1,
  email: 'a@example.com',
  name: 'Nguyễn Văn A',
  avatar: '',
  createdAt: new Date('2026-01-01T00:00:00Z'),
  ...overrides,
});

export const aProduct = (overrides: Partial<Product> = {}): Product => ({
  id: 1,
  name: 'Tai nghe Bluetooth',
  description: '',
  price: 590000,
  imageUrls: ['https://cdn.example.com/tai-nghe.png'],
  categoryId: 1,
  ...overrides,
});

export const aCategory = (overrides: Partial<Category> = {}): Category => ({
  id: 1,
  name: 'Âm thanh',
  imageUrls: [],
  ...overrides,
});

export const aPage = <T>(items: T[], overrides: Partial<Page<T>> = {}): Page<T> => ({
  items,
  page: 1,
  limit: 20,
  total: items.length,
  ...overrides,
});

export const aCartItem = (overrides: Partial<CartItem> = {}): CartItem => ({
  productId: 1,
  name: 'Tai nghe Bluetooth',
  price: 590000,
  imageUrl: null,
  quantity: 1,
  ...overrides,
});

export function memoryTokenStore(): TokenStore {
  let token: string | null = null;
  return { get: () => token, save: (t) => void (token = t), clear: () => void (token = null) };
}

export function memoryStorage(): KeyValueStorage {
  const data = new Map<string, string>();
  return {
    get: (k) => data.get(k) ?? null,
    set: (k, v) => void data.set(k, v),
    remove: (k) => void data.delete(k),
  };
}

export function memoryCartStore(items: CartItem[] = []): StorageCartStore {
  const store = new StorageCartStore(memoryStorage());
  if (items.length) store.set(items);
  return store;
}
