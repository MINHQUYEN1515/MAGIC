import { addToCart, cartCount, cartTotal, MAX_QUANTITY, removeFromCart, setQuantity, type CartProduct } from './Cart';

const phone: CartProduct = { id: 1, name: 'Điện thoại', price: 1000, imageUrls: ['https://cdn/p.png', 'https://cdn/q.png'] };
const cable: CartProduct = { id: 2, name: 'Cáp', price: 50, imageUrls: [] };

describe('Cart', () => {
  it('thêm sản phẩm mới với ảnh đầu tiên', () => {
    expect(addToCart([], phone)).toEqual([
      { productId: 1, name: 'Điện thoại', price: 1000, imageUrl: 'https://cdn/p.png', quantity: 1 },
    ]);
    expect(addToCart([], cable)[0]?.imageUrl).toBeNull();
  });

  it('thêm lại sản phẩm đã có thì cộng dồn số lượng, tối đa MAX_QUANTITY', () => {
    const items = addToCart(addToCart([], phone), phone, 2);

    expect(items).toHaveLength(1);
    expect(items[0]?.quantity).toBe(3);
    expect(addToCart(items, phone, 1000)[0]?.quantity).toBe(MAX_QUANTITY);
  });

  it('đặt số lượng ≤ 0 thì xoá khỏi giỏ', () => {
    const items = addToCart(addToCart([], phone), cable);

    expect(setQuantity(items, 1, 0)).toEqual(removeFromCart(items, 1));
    expect(setQuantity(items, 2, 4).find((i) => i.productId === 2)?.quantity).toBe(4);
  });

  it('tính tổng số lượng và tổng tiền', () => {
    const items = addToCart(addToCart([], phone, 2), cable, 3);

    expect(cartCount(items)).toBe(5);
    expect(cartTotal(items)).toBe(2150);
  });
});
