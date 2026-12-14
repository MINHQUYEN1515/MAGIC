import type { HttpClient } from '@/core/http/HttpClient';
import { CatalogApiRepository } from './CatalogApiRepository';

const fakeHttp = (response: unknown): HttpClient => ({
  get: vi.fn().mockResolvedValue({ status: 200, message: 'Thành công', response }),
  post: vi.fn(),
});

const productDto = {
  id: 1,
  created_at: '2026-11-29T16:36:57+07:00',
  updated_at: '2026-11-29T16:36:57+07:00',
  deleted_at: null,
  name: 'Windows 11 Pro',
  description: '',
  price: 5590000,
  image_url: ['https://cdn/a.png'],
  category_id: 8,
};

const calledUrl = (http: HttpClient) => new URL(vi.mocked(http.get).mock.calls[0]![0], 'http://x');

describe('CatalogApiRepository', () => {
  it('gọi /product/products kèm phân trang và map sang entity', async () => {
    const http = fakeHttp({ items: [productDto], page: 2, limit: 20, total: 7392 });

    const page = await new CatalogApiRepository(http).listProducts({ page: 2, limit: 20 });

    expect(calledUrl(http).pathname).toBe('/product/products');
    expect(Object.fromEntries(calledUrl(http).searchParams)).toEqual({ page: '2', limit: '20' });
    expect(page).toEqual({
      items: [
        { id: 1, name: 'Windows 11 Pro', description: '', price: 5590000, imageUrls: ['https://cdn/a.png'], categoryId: 8 },
      ],
      page: 2,
      limit: 20,
      total: 7392,
    });
  });

  it('gửi từ khoá tìm kiếm khi có', async () => {
    const http = fakeHttp({ items: [], page: 1, limit: 20, total: 0 });

    await new CatalogApiRepository(http).listProducts({ page: 1, limit: 20, search: 'iPhone 16' });

    expect(calledUrl(http).searchParams.get('search')).toBe('iPhone 16');
  });

  it('coi "items": null và "image_url": null là rỗng', async () => {
    const empty = await new CatalogApiRepository(fakeHttp({ items: null, page: 1, limit: 20, total: 0 })).listProducts({
      page: 1,
      limit: 20,
    });
    const categories = await new CatalogApiRepository(
      fakeHttp({ items: [{ ...productDto, id: 8, name: 'Phần mềm', image_url: null }], page: 1, limit: 100, total: 1 }),
    ).listCategories();

    expect(empty.items).toEqual([]);
    expect(categories).toEqual([{ id: 8, name: 'Phần mềm', imageUrls: [] }]);
  });
});
