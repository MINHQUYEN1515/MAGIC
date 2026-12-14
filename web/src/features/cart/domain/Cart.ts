export type CartItem = {
  productId: number;
  name: string;
  price: number;
  imageUrl: string | null;
  quantity: number;
};

// Chỉ những gì giỏ hàng cần từ một sản phẩm, để cart không phụ thuộc feature catalog.
export type CartProduct = {
  id: number;
  name: string;
  price: number;
  imageUrls: string[];
};

export const MAX_QUANTITY = 99;

const clampQuantity = (q: number) => Math.min(MAX_QUANTITY, Math.floor(q));

export function addToCart(items: readonly CartItem[], product: CartProduct, quantity = 1): CartItem[] {
  const existing = items.find((i) => i.productId === product.id);
  if (existing) return setQuantity(items, product.id, existing.quantity + quantity);
  return [
    ...items,
    {
      productId: product.id,
      name: product.name,
      price: product.price,
      imageUrl: product.imageUrls[0] ?? null,
      quantity: clampQuantity(quantity),
    },
  ];
}

// Số lượng ≤ 0 thì bỏ sản phẩm khỏi giỏ.
export function setQuantity(items: readonly CartItem[], productId: number, quantity: number): CartItem[] {
  if (!(quantity >= 1)) return removeFromCart(items, productId);
  return items.map((i) => (i.productId === productId ? { ...i, quantity: clampQuantity(quantity) } : i));
}

export function removeFromCart(items: readonly CartItem[], productId: number): CartItem[] {
  return items.filter((i) => i.productId !== productId);
}

export function cartCount(items: readonly CartItem[]): number {
  return items.reduce((sum, i) => sum + i.quantity, 0);
}

export function cartTotal(items: readonly CartItem[]): number {
  return items.reduce((sum, i) => sum + i.price * i.quantity, 0);
}
