import { memoryStorage } from '@/agent/fixtures';
import { StorageCartStore } from './StorageCartStore';

const item = { productId: 1, name: 'Cáp', price: 50, imageUrl: null, quantity: 2 };

describe('StorageCartStore', () => {
  it('lưu giỏ hàng và đọc lại ở phiên sau', () => {
    const storage = memoryStorage();
    new StorageCartStore(storage).set([item]);

    expect(new StorageCartStore(storage).get()).toEqual([item]);
  });

  it('báo cho subscriber và giữ nguyên tham chiếu khi chưa đổi', () => {
    const store = new StorageCartStore(memoryStorage());
    const listener = vi.fn();
    store.subscribe(listener);

    store.set([item]);

    expect(listener).toHaveBeenCalledTimes(1);
    expect(store.get()).toBe(store.get());
  });

  it('bỏ qua dữ liệu hỏng trong storage', () => {
    const storage = memoryStorage();
    storage.set('cart.items', '{không phải json');
    expect(new StorageCartStore(storage).get()).toEqual([]);

    storage.set('cart.items', JSON.stringify([item, { productId: 'x' }, { ...item, productId: 2, quantity: 0 }]));
    expect(new StorageCartStore(storage).get()).toEqual([item]);
  });
});
