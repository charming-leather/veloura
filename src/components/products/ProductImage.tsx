
import {
  Footprints,
  ShoppingBag,
  Gem,
  TreePine,
  Package,
} from 'lucide-react'

import type { Product } from '../../types'

interface ProductImageProps {
  product: Product
  size?: 'small' | 'medium' | 'large'
}

function ProductImage({ product, size = 'medium' }: ProductImageProps) {
  const iconSize = size === 'small' ? 18 : size === 'large' ? 34 : 26

  const category = product.category.toLowerCase()

  const CategoryIcon =
    category.includes('shoe') || category.includes('footwear')
      ? Footprints
      : category.includes('bag')
        ? ShoppingBag
        : category.includes('jewel')
          ? Gem
          : category.includes('wood')
            ? TreePine
            : Package

  if (product.imageUrl) {
    return (
      <img
        src={product.imageUrl}
        alt={product.name}
        className={`product-image product-image--${size}`}
      />
    )
  }

  return (
    <div className={`product-image-fallback product-image-fallback--${size}`}>
      <CategoryIcon size={iconSize} strokeWidth={1.6} />
    </div>
  )
}

export default ProductImage
