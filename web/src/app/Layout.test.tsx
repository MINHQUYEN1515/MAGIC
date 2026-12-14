import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider, useLocation } from 'react-router';
import { aCartItem, memoryCartStore, memoryTokenStore } from '@/agent/fixtures';
import type { Container } from './di/container';
import { DependenciesProvider } from './di/DependenciesProvider';
import { Layout } from './Layout';

function Probe() {
  const { pathname, search } = useLocation();
  return <p data-testid="location">{pathname + search}</p>;
}

// Layout dùng ScrollRestoration nên cần data router thật (MemoryRouter thường không đủ).
function renderLayout(deps: Partial<Container>, route = '/') {
  const router = createMemoryRouter([{ element: <Layout />, children: [{ path: '*', element: <Probe /> }] }], {
    initialEntries: [route],
  });
  render(
    <DependenciesProvider container={deps as Container}>
      <QueryClientProvider client={new QueryClient()}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </DependenciesProvider>,
  );
}

describe('Layout', () => {
  it('tìm kiếm đưa từ khoá lên URL trang chủ', async () => {
    renderLayout({ tokenStore: memoryTokenStore(), cartStore: memoryCartStore() }, '/cart');
    const user = userEvent.setup();

    await user.type(screen.getByRole('searchbox', { name: 'Tìm sản phẩm' }), '  iPhone 16 {Enter}');

    expect(screen.getByTestId('location')).toHaveTextContent('/?q=iPhone+16');
  });

  it('hiện số sản phẩm trong giỏ và nút đăng nhập khi chưa có token', () => {
    renderLayout({
      tokenStore: memoryTokenStore(),
      cartStore: memoryCartStore([aCartItem({ productId: 1, quantity: 2 }), aCartItem({ productId: 2, quantity: 1 })]),
    });

    expect(screen.getByRole('link', { name: 'Giỏ hàng, 3 sản phẩm' })).toHaveAttribute('href', '/cart');
    expect(screen.getByRole('link', { name: 'Đăng nhập' })).toHaveAttribute('href', '/login');
  });

  it('ô tìm kiếm hiện từ khoá đang có trên URL', () => {
    renderLayout({ tokenStore: memoryTokenStore(), cartStore: memoryCartStore() }, '/?q=Samsung');

    expect(screen.getByRole('searchbox', { name: 'Tìm sản phẩm' })).toHaveValue('Samsung');
  });
});
