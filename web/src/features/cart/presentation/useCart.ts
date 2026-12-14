import { useMemo, useSyncExternalStore } from 'react';
import { useDeps } from '@/app/di/useDeps';
import { addToCart, cartCount, cartTotal, removeFromCart, setQuantity, type CartProduct } from '../domain/Cart';

export function useCart() {
  const { cartStore } = useDeps();
  const items = useSyncExternalStore(cartStore.subscribe, cartStore.get);

  return useMemo(
    () => ({
      items,
      count: cartCount(items),
      total: cartTotal(items),
      quantityOf: (productId: number) => items.find((i) => i.productId === productId)?.quantity ?? 0,
      add: (product: CartProduct) => cartStore.set(addToCart(cartStore.get(), product)),
      setQuantity: (productId: number, quantity: number) =>
        cartStore.set(setQuantity(cartStore.get(), productId, quantity)),
      remove: (productId: number) => cartStore.set(removeFromCart(cartStore.get(), productId)),
      clear: () => cartStore.set([]),
    }),
    [items, cartStore],
  );
}
