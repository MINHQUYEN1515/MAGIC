import { useState } from 'react';
import { Link } from 'react-router';
import { GridIcon } from '@/shared/ui/icons';
import type { Category } from '../domain/Category';

const SKELETONS = Array.from({ length: 8 }, (_, i) => i);

type Props = {
  categories: Category[] | undefined;
  loading: boolean;
  activeId?: number;
};

// Lỗi hoặc rỗng thì ẩn hẳn: danh mục không được chặn việc xem sản phẩm.
export function CategoryStrip({ categories, loading, activeId }: Props) {
  if (loading) {
    return (
      <ul className="category-strip" aria-busy="true" aria-label="Đang tải danh mục">
        {SKELETONS.map((i) => (
          <li key={i} className="category-skeleton" />
        ))}
      </ul>
    );
  }
  if (!categories?.length) return null;

  return (
    <nav aria-label="Danh mục sản phẩm">
      <ul className="category-strip">
        <li>
          <Link to="/" className="category-item" aria-current={activeId ? undefined : 'page'}>
            <span className="category-icon category-icon--all" aria-hidden="true">
              <GridIcon width={26} height={26} />
            </span>
            <span className="category-name">Tất cả</span>
          </Link>
        </li>
        {categories.map((c) => (
          <li key={c.id}>
            <CategoryItem category={c} active={c.id === activeId} />
          </li>
        ))}
      </ul>
    </nav>
  );
}

function CategoryItem({ category, active }: { category: Category; active: boolean }) {
  const [imageFailed, setImageFailed] = useState(false);
  const image = imageFailed ? undefined : category.imageUrls[0];

  return (
    <Link
      to={`/?${new URLSearchParams({ category: String(category.id) })}`}
      className="category-item"
      aria-current={active ? 'page' : undefined}
    >
      <span className={`category-icon${image ? '' : ' category-icon--empty'}`}>
        {image && <img src={image} alt="" loading="lazy" onError={() => setImageFailed(true)} />}
      </span>
      <span className="category-name">{category.name}</span>
    </Link>
  );
}
