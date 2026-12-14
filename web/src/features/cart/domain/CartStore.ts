import type { CartItem } from './Cart';

// Kho giỏ hàng có thể theo dõi: get() phải trả cùng một mảng khi chưa đổi (useSyncExternalStore cần vậy).
export interface CartStore {
  get(): readonly CartItem[];
  set(items: readonly CartItem[]): void;
  subscribe(listener: () => void): () => void;
}
