import { useState } from 'react';
import { formatVnd } from '@/shared/format/money';
import { Button } from '@/shared/ui/Button';
import type { Product } from '../domain/Product';

type Props = {
  product: Product;
  categoryName?: string;
  inCart: number;
  onAdd: () => void;
};

export function ProductCard({ product, categoryName, inCart, onAdd }: Props) {
  const [imageFailed, setImageFailed] = useState(false);
  const image = imageFailed ? undefined : product.imageUrls[0];

  return (
    <article className="product-card">
      <div className={`product-media${image ? '' : ' product-media--empty'}`}>
        {image && <img src={image} alt={product.name} loading="lazy" onError={() => setImageFailed(true)} />}
      </div>
      <div className="product-body">
        {categoryName && <p className="product-category">{categoryName}</p>}
        <h3 className="product-name" title={product.name}>
          {product.name}
        </h3>
        <p className="product-price">{formatVnd(product.price)}</p>
        {/* Luôn giữ chỗ một dòng để thêm vào giỏ không làm xô lệch thẻ. */}
        <p className="product-incart" aria-live="polite">
          {inCart > 0 ? `Đã có ${inCart} trong giỏ` : ''}
        </p>
        <Button onClick={onAdd} aria-label={`Thêm vào giỏ: ${product.name}`}>
          Thêm vào giỏ
        </Button>
      </div>
    </article>
  );
}
