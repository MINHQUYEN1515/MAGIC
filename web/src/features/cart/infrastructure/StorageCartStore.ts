import type { KeyValueStorage } from '@/core/storage/KeyValueStorage';
import type { CartItem } from '../domain/Cart';
import type { CartStore } from '../domain/CartStore';

const KEY = 'cart.items';

export class StorageCartStore implements CartStore {
  private readonly storage: KeyValueStorage;
  private readonly listeners = new Set<() => void>();
  private items: readonly CartItem[] | null = null;

  constructor(storage: KeyValueStorage) {
    this.storage = storage;
  }

  // Arrow function để truyền thẳng vào useSyncExternalStore mà không mất `this`.
  get = (): readonly CartItem[] => {
    this.items ??= parse(this.storage.get(KEY));
    return this.items;
  };

  set = (items: readonly CartItem[]): void => {
    this.items = items;
    if (items.length) this.storage.set(KEY, JSON.stringify(items));
    else this.storage.remove(KEY);
    this.listeners.forEach((l) => l());
  };

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };
}

// Dữ liệu trong localStorage có thể hỏng hoặc từ phiên bản cũ: bỏ những mục không hợp lệ.
function parse(raw: string | null): CartItem[] {
  if (!raw) return [];
  try {
    const data: unknown = JSON.parse(raw);
    return Array.isArray(data) ? data.filter(isCartItem) : [];
  } catch {
    return [];
  }
}

function isCartItem(v: unknown): v is CartItem {
  const i = v as CartItem;
  return (
    typeof i === 'object' &&
    i !== null &&
    Number.isInteger(i.productId) &&
    typeof i.name === 'string' &&
    typeof i.price === 'number' &&
    (typeof i.imageUrl === 'string' || i.imageUrl === null) &&
    Number.isInteger(i.quantity) &&
    i.quantity > 0
  );
}
