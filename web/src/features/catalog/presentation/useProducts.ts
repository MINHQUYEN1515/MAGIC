import { useInfiniteQuery } from '@tanstack/react-query';
import { useDeps } from '@/app/di/useDeps';
import { hasNextPage } from '../domain/Page';
import { catalogKeys } from './catalogKeys';

// Tải dần từng trang ("Xem thêm"), mỗi từ khoá là một danh sách riêng trong cache.
export function useProducts(search: string) {
  const { listProducts } = useDeps();
  return useInfiniteQuery({
    queryKey: catalogKeys.products({ search }),
    queryFn: ({ pageParam }) => listProducts.execute({ page: pageParam, search }),
    initialPageParam: 1,
    getNextPageParam: (last) => (hasNextPage(last) ? last.page + 1 : undefined),
  });
}
