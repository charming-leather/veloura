
import {
  Store as StoreIcon,
  ArrowUpRight,
  Package,
  Pencil,
} from 'lucide-react'
import type { Store } from '../../types'

interface StoreCardProps {
  store: Store
  productCount: number
  onOpen: (store: Store) => void
  onEdit: (store: Store) => void
}

function StoreCard({
  store,
  productCount,
  onOpen,
  onEdit,
}: StoreCardProps) {
  return (
    <div className="store-card-wrapper">
      <button
        type="button"
        className="store-card"
        style={{ '--store-color': store.color } as React.CSSProperties}
        onClick={() => onOpen(store)}
      >
        <div className="store-card-awning">
          <span />
          <span />
          <span />
          <span />
          <span />
        </div>

        <div className="store-card-front">
          <div className="store-card-sign">
            <StoreIcon size={24} />
            <span>{store.name}</span>
          </div>

          <div className="store-card-window">
            <div className="store-card-window-content">
              <Package size={30} />
              <span>Your little shop</span>
            </div>
          </div>

          <div className="store-card-door" />
        </div>

        <div className="store-card-info">
          <div>
            <h3>{store.name}</h3>
            <p>
              {productCount} {productCount === 1 ? 'product' : 'products'}
            </p>
          </div>

          <span className="store-card-open">
            <ArrowUpRight size={19} />
          </span>
        </div>
      </button>

      <button
        type="button"
        className="store-card-edit-button"
        onClick={() => onEdit(store)}
        aria-label={`Edit ${store.name}`}
        title="Edit store"
      >
        <Pencil size={16} />
      </button>
    </div>
  )
}

export default StoreCard
