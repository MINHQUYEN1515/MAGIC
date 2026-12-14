import type { CatalogRepository } from '../domain/CatalogRepository';
import { DEFAULT_PAGE_SIZE, ListProducts } from './ListProducts';

const fakeRepo = (): CatalogRepository => ({
  listProducts: vi.fn().mockResolvedValue({ items: [], page: 1, limit: DEFAULT_PAGE_SIZE, total: 0 }),
  listCategories: vi.fn(),
});

describe('ListProducts', () => {
  it('mặc định trang 1 với số lượng mặc định, không có từ khoá', async () => {
    const repo = fakeRepo();

    await new ListProducts(repo).execute();

    expect(repo.listProducts).toHaveBeenCalledWith({ page: 1, limit: DEFAULT_PAGE_SIZE });
  });

  it('kẹp trang/số lượng sai về khoảng hợp lệ', async () => {
    const repo = fakeRepo();
    const list = new ListProducts(repo);

    await list.execute({ page: -3, limit: 500 });
    await list.execute({ page: Number.NaN, limit: 2.7 });

    expect(repo.listProducts).toHaveBeenNthCalledWith(1, { page: 1, limit: 100 });
    expect(repo.listProducts).toHaveBeenNthCalledWith(2, { page: 1, limit: 2 });
  });

  it('chuẩn hoá từ khoá và bỏ từ khoá chỉ có khoảng trắng', async () => {
    const repo = fakeRepo();
    const list = new ListProducts(repo);

    await list.execute({ search: '  iPhone   16  ' });
    await list.execute({ search: '   ' });

    expect(repo.listProducts).toHaveBeenNthCalledWith(1, { page: 1, limit: DEFAULT_PAGE_SIZE, search: 'iPhone 16' });
    expect(repo.listProducts).toHaveBeenNthCalledWith(2, { page: 1, limit: DEFAULT_PAGE_SIZE });
  });
});
