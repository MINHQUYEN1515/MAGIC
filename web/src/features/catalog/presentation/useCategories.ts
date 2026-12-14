import { useQuery } from '@tanstack/react-query';
import { useDeps } from '@/app/di/useDeps';
import { catalogKeys } from './catalogKeys';

export function useCategories() {
  const { listCategories } = useDeps();
  return useQuery({
    queryKey: catalogKeys.categories(),
    queryFn: () => listCategories.execute(),
    staleTime: 5 * 60_000, // danh mục ít đổi
  });
}
