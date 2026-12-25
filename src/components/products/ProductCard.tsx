
import { Pencil, Trash2 } from 'lucide-react'
import type { Product } from '../../types'
import ProductImage from './ProductImage'

interface ProductCardProps {
  product: Product
  onEdit: (product: Product) => void
  onDelete: (product: Product) => void
}

function ProductCard({
  product,
  onEdit,
  onDelete,
}: ProductCardProps) {
  return (
    <article className="product-card">
      <ProductImage product={product} size="large" />

      <div className="product-card-content">
        <div className="product-card-heading">
          <div>
            <span className="product-category-label">
              {product.category}
            </span>

            <h3>{product.name}</h3>
          </div>

          <span className={`product-status product-status--${product.status}`}>
            {product.status}
          </span>
        </div>

        {product.description && (
          <p className="product-description">
            {product.description}
          </p>
        )}

        <div className="product-prices">
          <div>
            <span>Selling price</span>
            <strong>
              {product.sellingPrice.toLocaleString('en-ZA', {
                style: 'currency',
                currency: 'ZAR',
              })}
            </strong>
          </div>

          {product.costPrice !== undefined && (
            <div>
              <span>Cost price</span>
              <strong>
                {product.costPrice.toLocaleString('en-ZA', {
                  style: 'currency',
                  currency: 'ZAR',
                })}
              </strong>
            </div>
          )}
        </div>

        <div className="product-card-actions">
          <button type="button" onClick={() => onEdit(product)}>
            <Pencil size={16} />
            Edit
          </button>

          <button
            type="button"
            className="product-delete-button"
            onClick={() => onDelete(product)}
          >
            <Trash2 size={16} />
            Delete
          </button>
        </div>
      </div>
    </article>
  )
}

export default ProductCard
