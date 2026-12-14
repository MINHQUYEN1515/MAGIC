import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { aCategory, aPage, aProduct, memoryCartStore } from '@/agent/fixtures';
import { renderWithProviders } from '@/agent/renderWithProviders';
import { HttpError } from '@/core/http/HttpError';
import { formatVnd } from '@/shared/format/money';
import type { ListCategories } from '../application/ListCategories';
import type { ListProducts } from '../application/ListProducts';
import type { Product } from '../domain/Product';
import { ProductListPage } from './ProductListPage';

// Testing Library đổi khoảng trắng không ngắt (Intl chèn trước ₫) thành dấu cách thường.
const vnd = (amount: number) => formatVnd(amount).replace(/\s/g, ' ');

const fakeListProducts = (execute: ListProducts['execute']) => ({ execute }) as unknown as ListProducts;
const fakeListCategories = (execute: ListCategories['execute']) => ({ execute }) as unknown as ListCategories;
const categories = fakeListCategories(() => Promise.resolve([aCategory({ id: 3, name: 'Âm thanh' })]));
const products = (from: number, count: number): Product[] =>
  Array.from({ length: count }, (_, i) => aProduct({ id: from + i, name: `Sản phẩm ${from + i}` }));

function renderPage(listProducts: ListProducts, route = '/', cartStore = memoryCartStore()) {
  return renderWithProviders(<ProductListPage />, { listProducts, listCategories: categories, cartStore }, route);
}

describe('ProductListPage', () => {
  it('vào trang là tải sản phẩm, hiện giá, tên danh mục và tổng số', async () => {
    renderPage(
      fakeListProducts(() =>
        Promise.resolve(aPage([aProduct({ name: 'Loa JBL', price: 1990000, categoryId: 3 })], { total: 7392 })),
      ),
    );

    expect(screen.getByRole('heading', { name: 'Tất cả sản phẩm' })).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Loa JBL' })).toBeInTheDocument();
    expect(screen.getByText(vnd(1990000))).toBeInTheDocument();
    expect(await within(screen.getByRole('article')).findByText('Âm thanh')).toBeInTheDocument();
    expect(screen.getByText('Đang xem 1 / 7.392 sản phẩm')).toBeInTheDocument();
  });

  it('hiện dải danh mục ở trang chủ, ẩn khi đang tìm kiếm', async () => {
    const listProducts = fakeListProducts(() => Promise.resolve(aPage([aProduct({ name: 'Loa JBL', categoryId: 1 })])));
    const { unmount } = renderPage(listProducts);

    const nav = await screen.findByRole('navigation', { name: 'Danh mục sản phẩm' });
    expect(within(nav).getByText('Âm thanh')).toBeInTheDocument();
    unmount();

    renderPage(listProducts, '/?q=loa');
    expect(await screen.findByRole('heading', { name: 'Loa JBL' })).toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: 'Danh mục sản phẩm' })).not.toBeInTheDocument();
  });

  it('"Xem thêm" tải trang kế tiếp và ẩn đi khi hết dữ liệu', async () => {
    const execute = vi.fn<ListProducts['execute']>(({ page = 1 } = {}) =>
      // Trang 2 trả total = 0 giống backend hiện tại: không được làm sai số đếm.
      Promise.resolve(
        page === 1 ? aPage(products(1, 20), { total: 25 }) : aPage(products(21, 5), { page: 2, total: 0 }),
      ),
    );
    renderPage(fakeListProducts(execute));
    const user = userEvent.setup();

    await user.click(await screen.findByRole('button', { name: 'Xem thêm sản phẩm' }));

    expect(await screen.findByRole('heading', { name: 'Sản phẩm 25' })).toBeInTheDocument();
    expect(execute).toHaveBeenLastCalledWith({ page: 2, search: '' });
    expect(screen.getByText('Đang xem 25 / 25 sản phẩm')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Xem thêm sản phẩm' })).not.toBeInTheDocument();
  });

  it('tìm theo từ khoá trên URL (?q=)', async () => {
    const execute = vi.fn<ListProducts['execute']>(() => Promise.resolve(aPage([aProduct({ name: 'iPhone 16' })])));
    renderPage(fakeListProducts(execute), '/?q=iPhone');

    expect(await screen.findByRole('heading', { name: 'iPhone 16' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Kết quả tìm kiếm “iPhone”' })).toBeInTheDocument();
    expect(execute).toHaveBeenCalledWith({ page: 1, search: 'iPhone' });
  });

  it('báo không tìm thấy và cho quay về tất cả sản phẩm', async () => {
    renderPage(
      fakeListProducts(() => Promise.resolve(aPage([]))),
      '/?q=abc',
    );

    expect(await screen.findByText('Không tìm thấy sản phẩm nào cho “abc”.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Xem tất cả sản phẩm' })).toHaveAttribute('href', '/');
  });

  it('thêm vào giỏ cộng dồn số lượng', async () => {
    const cartStore = memoryCartStore();
    renderPage(fakeListProducts(() => Promise.resolve(aPage([aProduct({ id: 9, name: 'Loa JBL' })]))), '/', cartStore);
    const user = userEvent.setup();

    const add = await screen.findByRole('button', { name: 'Thêm vào giỏ: Loa JBL' });
    await user.click(add);
    await user.click(add);

    expect(screen.getByText('Đã có 2 trong giỏ')).toBeInTheDocument();
    expect(cartStore.get()).toMatchObject([{ productId: 9, quantity: 2 }]);
  });

  it('vẫn hiện sản phẩm khi API danh mục lỗi', async () => {
    renderWithProviders(<ProductListPage />, {
      listProducts: fakeListProducts(() => Promise.resolve(aPage([aProduct({ name: 'Loa JBL' })]))),
      listCategories: fakeListCategories(() => Promise.reject(new HttpError(500, 'lỗi danh mục'))),
      cartStore: memoryCartStore(),
    });

    expect(await screen.findByRole('heading', { name: 'Loa JBL' })).toBeInTheDocument();
    expect(screen.queryByText('lỗi danh mục')).not.toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: 'Danh mục sản phẩm' })).not.toBeInTheDocument();
  });

  it('hiển thị lỗi từ backend và cho thử lại', async () => {
    renderPage(fakeListProducts(() => Promise.reject(new HttpError(500, 'lỗi truy vấn'))));

    expect(await screen.findByText('lỗi truy vấn')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Thử lại' })).toBeInTheDocument();
  });
});
