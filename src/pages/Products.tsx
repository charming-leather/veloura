
import { useMemo, useState } from 'react'
import {
  Plus,
  Search,
  Package,
  Store as StoreIcon,
  ArrowLeft,
} from 'lucide-react'

import type { Product, Store } from '../types'
import { useVeloura } from '../context/VelouraContext'
import ProductCard from '../components/products/ProductCard'
import ProductForm from '../components/products/ProductForm'
import StoreCard from '../components/products/StoreCard'
import StoreForm from '../components/products/StoreForm'

function Products() {
  const {
    stores,
    products,
    addStore,
    updateStore,
    saveProduct,
    deleteProduct,
  } = useVeloura()

  const [selectedStoreId, setSelectedStoreId] = useState<string | null>(null)

  const [showStoreForm, setShowStoreForm] = useState(false)
  const [editingStore, setEditingStore] = useState<Store | undefined>()

  const [showProductForm, setShowProductForm] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | undefined>()

  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')

  // Always use the latest store information from the shared context.
  const selectedStore = stores.find(
    (store) => store.id === selectedStoreId,
  ) ?? null

  const storeCategories = selectedStore?.categories ?? []

  const storeProducts = useMemo(() => {
    if (!selectedStore) return []

    return products.filter(
      (product) => product.storeId === selectedStore.id,
    )
  }, [products, selectedStore])

  const filteredProducts = useMemo(() => {
    return storeProducts.filter((product) => {
      const matchesSearch =
        product.name.toLowerCase().includes(search.toLowerCase()) ||
        product.category.toLowerCase().includes(search.toLowerCase())

      const matchesCategory =
        selectedCategory === 'All' ||
        product.category === selectedCategory

      return matchesSearch && matchesCategory
    })
  }, [storeProducts, search, selectedCategory])

  function handleOpenStore(store: Store) {
    setSelectedStoreId(store.id)
    setSearch('')
    setSelectedCategory('All')
  }

  function handleSaveStore(store: Store) {
    if (editingStore) {
      updateStore(store)
    } else {
      addStore(store)
      setSelectedStoreId(store.id)
    }

    setShowStoreForm(false)
    setEditingStore(undefined)
  }

  function openCreateStoreForm() {
    setEditingStore(undefined)
    setShowStoreForm(true)
  }

  function openEditStoreForm(store: Store) {
    setEditingStore(store)
    setShowStoreForm(true)
  }

  function handleSaveProduct(product: Product) {
    saveProduct(product)
    closeProductForm()
  }

  function handleDeleteProduct(product: Product) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.name}"?`,
    )

    if (confirmed) {
      deleteProduct(product.id)
    }
  }

  function openAddProductForm() {
    setEditingProduct(undefined)
    setShowProductForm(true)
  }

  function openEditProductForm(product: Product) {
    setEditingProduct(product)
    setShowProductForm(true)
  }

  function closeProductForm() {
    setShowProductForm(false)
    setEditingProduct(undefined)
  }

  function returnToStores() {
    setSelectedStoreId(null)
    setSearch('')
    setSelectedCategory('All')
  }

  if (!selectedStore) {
    return (
      <section className="stores-page">
        <div className="stores-page-header">
          <div>
            <p className="workspace-label">VELOURA WORKSPACE</p>
            <h1>My Stores</h1>
            <p>
              Your businesses, all in one place. Choose a store to
              manage its products.
            </p>
          </div>

          <button
            type="button"
            className="add-product-button"
            onClick={openCreateStoreForm}
          >
            <Plus size={19} />
            Create store
          </button>
        </div>

        <div className="stores-overview">
          <div>
            <StoreIcon size={21} />
            <span>Total stores</span>
            <strong>{stores.length}</strong>
          </div>

          <div>
            <Package size={21} />
            <span>Total products</span>
            <strong>{products.length}</strong>
          </div>
        </div>

        <div className="stores-section-heading">
          <div>
            <h2>Your little shops</h2>
            <p>Select a store to open its product catalogue.</p>
          </div>

          <span>{stores.length} stores</span>
        </div>

        {stores.length > 0 ? (
          <div className="stores-grid">
            {stores.map((store) => (
              <StoreCard
                key={store.id}
                store={store}
                productCount={
                  products.filter(
                    (product) => product.storeId === store.id,
                  ).length
                }
                onOpen={handleOpenStore}
                onEdit={openEditStoreForm}
              />
            ))}
          </div>
        ) : (
          <div className="products-empty-state">
            <StoreIcon size={34} />
            <h3>Your first store starts here</h3>
            <p>Create a store to start organising your products.</p>

            <button
              type="button"
              className="add-product-button"
              onClick={openCreateStoreForm}
            >
              <Plus size={18} />
              Create your first store
            </button>
          </div>
        )}

        {showStoreForm && (
          <div className="product-modal-overlay">
            <div
              className="product-modal"
              role="dialog"
              aria-modal="true"
              aria-label={editingStore ? 'Edit store' : 'Create store'}
            >
              <StoreForm
                initialStore={editingStore}
                onSave={handleSaveStore}
                onCancel={() => {
                  setShowStoreForm(false)
                  setEditingStore(undefined)
                }}
              />
            </div>
          </div>
        )}
      </section>
    )
  }

  return (
    <section className="products-page">
      <button
        type="button"
        className="back-to-stores-button"
        onClick={returnToStores}
      >
        <ArrowLeft size={18} />
        Back to my stores
      </button>

      <div
        className="products-page-header"
        style={{ '--store-color': selectedStore.color } as React.CSSProperties}
      >
        <div>
          <p className="workspace-label">YOUR STORE</p>
          <h1>{selectedStore.name}</h1>
          <p>Manage the products in this store.</p>
        </div>

        <button
          type="button"
          className="add-product-button"
          onClick={openAddProductForm}
        >
          <Plus size={19} />
          Add product
        </button>
      </div>

      <div className="products-summary">
        <div>
          <Package size={21} />
          <span>Total products</span>
          <strong>{storeProducts.length}</strong>
        </div>

        <div>
          <span>Active products</span>
          <strong>
            {storeProducts.filter(
              (product) => product.status === 'active',
            ).length}
          </strong>
        </div>

        <div>
          <span>Inactive products</span>
          <strong>
            {storeProducts.filter(
              (product) => product.status === 'inactive',
            ).length}
          </strong>
        </div>
      </div>

      <div className="products-toolbar">
        <div className="products-search">
          <Search size={19} />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search products..."
            aria-label="Search products"
          />
        </div>

        <div className="products-category-filters">
          {['All', ...storeCategories].map((category) => (
            <button
              key={category}
              type="button"
              className={
                selectedCategory === category ? 'active' : ''
              }
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      <div className="products-results-heading">
        <h2>{selectedStore.name} catalogue</h2>
        <span>{filteredProducts.length} products</span>
      </div>

      {filteredProducts.length > 0 ? (
        <div className="products-grid">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onEdit={openEditProductForm}
              onDelete={handleDeleteProduct}
            />
          ))}
        </div>
      ) : (
        <div className="products-empty-state">
          <Package size={34} />
          <h3>
            {storeProducts.length === 0
              ? 'Your catalogue is empty'
              : 'No products found'}
          </h3>
          <p>
            {storeProducts.length === 0
              ? 'Add your first product to this store.'
              : 'Try another search or category.'}
          </p>

          {storeProducts.length === 0 && (
            <button
              type="button"
              className="add-product-button"
              onClick={openAddProductForm}
            >
              <Plus size={18} />
              Add your first product
            </button>
          )}
        </div>
      )}

      {showProductForm && (
        <div className="product-modal-overlay">
          <div
            className="product-modal"
            role="dialog"
            aria-modal="true"
            aria-label={editingProduct ? 'Edit product' : 'Add product'}
          >
            <ProductForm
              storeId={selectedStore.id}
              categories={storeCategories}
              initialProduct={editingProduct}
              onSave={handleSaveProduct}
              onCancel={closeProductForm}
            />
          </div>
        </div>
      )}
    </section>
  )
}

export default Products
