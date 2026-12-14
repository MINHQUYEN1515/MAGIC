import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { aCartItem, memoryCartStore } from '@/agent/fixtures';
import { renderWithProviders } from '@/agent/renderWithProviders';
import { formatVnd } from '@/shared/format/money';
import { CartPage } from './CartPage';

// Testing Library đổi khoảng trắng không ngắt (Intl chèn trước ₫) thành dấu cách thường.
const vnd = (amount: number) => formatVnd(amount).replace(/\s/g, ' ');

const twoItems = () =>
  memoryCartStore([
    aCartItem({ productId: 1, name: 'Loa JBL', price: 1000000, quantity: 2 }),
    aCartItem({ productId: 2, name: 'Cáp sạc', price: 50000, quantity: 1 }),
  ]);

describe('CartPage', () => {
  it('báo giỏ trống và dẫn về cửa hàng', () => {
    renderWithProviders(<CartPage />, { cartStore: memoryCartStore() });

    expect(screen.getByText('Giỏ hàng của bạn đang trống.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Tiếp tục mua sắm' })).toHaveAttribute('href', '/');
  });

  it('hiển thị sản phẩm và tổng tiền', () => {
    renderWithProviders(<CartPage />, { cartStore: twoItems() });

    expect(screen.getByRole('heading', { name: 'Loa JBL' })).toBeInTheDocument();
    expect(screen.getByText('3 sản phẩm')).toBeInTheDocument();
    expect(screen.getByTestId('cart-total')).toHaveTextContent(vnd(2050000));
  });

  it('tăng, giảm và xoá sản phẩm cập nhật tổng tiền', async () => {
    const cartStore = twoItems();
    renderWithProviders(<CartPage />, { cartStore });
    const user = userEvent.setup();

    await user.click(screen.getByRole('button', { name: 'Tăng số lượng Cáp sạc' }));
    expect(screen.getByLabelText('Số lượng Cáp sạc')).toHaveValue(2);

    await user.click(screen.getByRole('button', { name: 'Giảm số lượng Loa JBL' }));
    expect(screen.getByTestId('cart-total')).toHaveTextContent(vnd(1100000));

    await user.click(screen.getByRole('button', { name: 'Xoá Loa JBL khỏi giỏ' }));
    expect(screen.queryByRole('heading', { name: 'Loa JBL' })).not.toBeInTheDocument();
    expect(cartStore.get()).toMatchObject([{ productId: 2, quantity: 2 }]);
  });

  it('xoá hết giỏ hàng', async () => {
    renderWithProviders(<CartPage />, { cartStore: twoItems() });

    await userEvent.setup().click(screen.getByRole('button', { name: 'Xoá hết giỏ hàng' }));

    expect(screen.getByText('Giỏ hàng của bạn đang trống.')).toBeInTheDocument();
  });
});
