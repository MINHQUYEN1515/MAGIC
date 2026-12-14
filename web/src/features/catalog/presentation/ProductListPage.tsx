import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router';
import { errorMessage } from '@/core/http/HttpError';
import { useCart } from '@/features/cart/presentation/useCart';
import { Button } from '@/shared/ui/Button';
import type { Product } from '../domain/Product';
import { CategoryStrip } from './CategoryStrip';
import { ProductCard } from './ProductCard';
import { useCategories } from './useCategories';
import { useProducts } from './useProducts';

const SKELETONS = Array.from({ length: 10 }, (_, i) => i);

export function ProductListPage() {
  const [params] = useSearchParams();
  const search = params.get('q')?.trim() ?? '';
  const categoryId = toCategoryId(params.get('category'));
  const products = useProducts(search, categoryId);
  // Danh mục lỗi thì vẫn xem/mua hàng bình thường.
  const { data: categories, isPending: categoriesLoading } = useCategories();
  const cart = useCart();

  const categoryName = useMemo(() => new Map(categories?.map((c) => [c.id, c.name])), [categories]);
  const items = useMemo(() => uniqueById(products.data?.pages.flatMap((p) => p.items) ?? []), [products.data]);
  const total = products.data?.pages[0]?.total ?? 0; // chỉ trang 1 có total đúng

  return (
    <section className="shop">
      <div className="shop-inner">
        {!search && <CategoryStrip categories={categories} loading={categoriesLoading} activeId={categoryId} />}

        <header className="shop-head">
          <h1>
            {search
              ? `Kết quả tìm kiếm “${search}”`
              : categoryId
                ? (categoryName.get(categoryId) ?? 'Danh mục')
                : 'Tất cả sản phẩm'}
          </h1>
          {products.data && items.length > 0 && (
            <p className="muted">
              Đang xem {items.length.toLocaleString('vi-VN')} / {Math.max(total, items.length).toLocaleString('vi-VN')}{' '}
              sản phẩm
            </p>
          )}
        </header>

        {products.isPending ? (
          <ul className="product-grid" aria-busy="true" aria-label="Đang tải sản phẩm">
            {SKELETONS.map((i) => (
              <li key={i} className="product-skeleton" />
            ))}
          </ul>
        ) : products.isError && items.length === 0 ? (
          <div className="shop-state">
            <p className="error">{errorMessage(products.error)}</p>
            <Button onClick={() => products.refetch()}>Thử lại</Button>
          </div>
        ) : items.length === 0 ? (
          <div className="shop-state">
            <p className="muted">
              {search
                ? `Không tìm thấy sản phẩm nào cho “${search}”.`
                : categoryId
                  ? 'Danh mục này chưa có sản phẩm.'
                  : 'Chưa có sản phẩm nào.'}
            </p>
            {(search || categoryId) && (
              <Link to="/" className="btn btn-outline">
                Xem tất cả sản phẩm
              </Link>
            )}
          </div>
        ) : (
          <>
            <ul className="product-grid">
              {items.map((p) => (
                <li key={p.id}>
                  <ProductCard
                    product={p}
                    categoryName={categoryName.get(p.categoryId)}
                    inCart={cart.quantityOf(p.id)}
                    onAdd={() => cart.add(p)}
                  />
                </li>
              ))}
            </ul>

            <div className="load-more">
              {products.isFetchNextPageError && <p className="error">{errorMessage(products.error)}</p>}
              {products.hasNextPage && (
                <Button
                  variant="outline"
                  disabled={products.isFetchingNextPage}
                  onClick={() => products.fetchNextPage()}
                >
                  {products.isFetchingNextPage ? 'Đang tải…' : 'Xem thêm sản phẩm'}
                </Button>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  );
}

// `?category=` lấy từ URL: chỉ nhận số nguyên dương, còn lại coi như xem tất cả.
function toCategoryId(raw: string | null): number | undefined {
  const id = Number(raw);
  return raw && Number.isSafeInteger(id) && id > 0 ? id : undefined;
}

// Phân trang bằng offset có thể trả trùng sản phẩm giữa hai trang (dữ liệu đổi giữa hai lần gọi).
function uniqueById(products: Product[]): Product[] {
  const seen = new Set<number>();
  return products.filter((p) => !seen.has(p.id) && seen.add(p.id));
}
