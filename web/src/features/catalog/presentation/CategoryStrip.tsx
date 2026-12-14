import { useState } from 'react';
import type { Category } from '../domain/Category';

const SKELETONS = Array.from({ length: 8 }, (_, i) => i);

type Props = {
  categories: Category[] | undefined;
  loading: boolean;
};

// Lỗi hoặc rỗng thì ẩn hẳn: danh mục không được chặn việc xem sản phẩm.
export function CategoryStrip({ categories, loading }: Props) {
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
        {categories.map((c) => (
          <li key={c.id}>
            <CategoryItem category={c} />
          </li>
        ))}
      </ul>
    </nav>
  );
}

function CategoryItem({ category }: { category: Category }) {
  const [imageFailed, setImageFailed] = useState(false);
  const image = imageFailed ? undefined : category.imageUrls[0];

  return (
    <div className="category-item">
      <span className={`category-icon${image ? '' : ' category-icon--empty'}`}>
        {image && <img src={image} alt="" loading="lazy" onError={() => setImageFailed(true)} />}
      </span>
      <span className="category-name">{category.name}</span>
    </div>
  );
}
