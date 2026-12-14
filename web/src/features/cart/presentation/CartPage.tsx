import { Link } from 'react-router';
import { formatVnd } from '@/shared/format/money';
import { Button } from '@/shared/ui/Button';
import { MAX_QUANTITY } from '../domain/Cart';
import { useCart } from './useCart';

export function CartPage() {
  const cart = useCart();

  return (
    <section className="shop">
      <div className="shop-inner">
        <header className="shop-head">
          <h1>Giỏ hàng</h1>
          {cart.count > 0 && <p className="muted">{cart.count} sản phẩm</p>}
        </header>

        {cart.items.length === 0 ? (
          <div className="shop-state">
            <p className="muted">Giỏ hàng của bạn đang trống.</p>
            <Link to="/" className="btn btn-primary">
              Tiếp tục mua sắm
            </Link>
          </div>
        ) : (
          <div className="cart-layout">
            <ul className="cart-list">
              {cart.items.map((item) => (
                <li key={item.productId} className="cart-item">
                  {item.imageUrl ? (
                    <img className="cart-thumb" src={item.imageUrl} alt="" loading="lazy" />
                  ) : (
                    <div className="cart-thumb product-media--empty" aria-hidden="true" />
                  )}
                  <div className="cart-info">
                    <h3>{item.name}</h3>
                    <p className="muted">{formatVnd(item.price)}</p>
                  </div>
                  <div className="cart-side">
                    <div className="qty">
                      <button
                        type="button"
                        aria-label={`Giảm số lượng ${item.name}`}
                        onClick={() => cart.setQuantity(item.productId, item.quantity - 1)}
                      >
                        −
                      </button>
                      <input
                        type="number"
                        inputMode="numeric"
                        min={1}
                        max={MAX_QUANTITY}
                        value={item.quantity}
                        aria-label={`Số lượng ${item.name}`}
                        onChange={(e) => {
                          const q = Number(e.target.value);
                          if (q >= 1) cart.setQuantity(item.productId, q);
                        }}
                      />
                      <button
                        type="button"
                        aria-label={`Tăng số lượng ${item.name}`}
                        disabled={item.quantity >= MAX_QUANTITY}
                        onClick={() => cart.setQuantity(item.productId, item.quantity + 1)}
                      >
                        +
                      </button>
                    </div>
                    <p className="cart-line-total">{formatVnd(item.price * item.quantity)}</p>
                    <button
                      type="button"
                      className="link-button"
                      aria-label={`Xoá ${item.name} khỏi giỏ`}
                      onClick={() => cart.remove(item.productId)}
                    >
                      Xoá
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <aside className="cart-summary" aria-label="Tóm tắt đơn hàng">
              <h2>Tóm tắt</h2>
              <div className="cart-summary-row">
                <span>Tạm tính</span>
                <strong data-testid="cart-total">{formatVnd(cart.total)}</strong>
              </div>
              <Button disabled>Đặt hàng</Button>
              <p className="muted cart-note">Chức năng đặt hàng đang được phát triển.</p>
              <Link to="/" className="btn btn-outline">
                Tiếp tục mua sắm
              </Link>
              <button type="button" className="link-button" onClick={cart.clear}>
                Xoá hết giỏ hàng
              </button>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}
