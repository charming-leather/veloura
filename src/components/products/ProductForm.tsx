import { useState } from 'react'
import { ImagePlus, Camera, X } from 'lucide-react'
import type { Product } from '../../types'

interface ProductFormProps {
  storeId: string
  initialProduct?: Product
  onSave: (product: Product) => void
  onCancel: () => void
}

function ProductForm({
  storeId,
  initialProduct,
  onSave,
  onCancel,
}: ProductFormProps) {
  const [name, setName] = useState(initialProduct?.name ?? '')
  const [description, setDescription] = useState(
    initialProduct?.description ?? '',
  )
  const [category, setCategory] = useState(
    initialProduct?.category ?? 'Shoes',
  )
  const [sellingPrice, setSellingPrice] = useState(
    initialProduct?.sellingPrice?.toString() ?? '',
  )
  const [costPrice, setCostPrice] = useState(
    initialProduct?.costPrice?.toString() ?? '',
  )
  const [imageUrl, setImageUrl] = useState(
    initialProduct?.imageUrl ?? '',
  )
  const [status, setStatus] = useState<Product['status']>(
    initialProduct?.status ?? 'active',
  )

  function handleImageChange(file?: File) {
    if (!file) return

    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image.')
      return
    }

    const reader = new FileReader()

    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageUrl(reader.result)
      }
    }

    reader.readAsDataURL(file)
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const product: Product = {
        id: initialProduct?.id ?? crypto.randomUUID(),
        storeId,
      name: name.trim(),
      description: description.trim(),
      category,
      sellingPrice: Number(sellingPrice),
      ...(costPrice !== '' ? { costPrice: Number(costPrice) } : {}),
      ...(imageUrl ? { imageUrl } : {}),
      dateAdded: initialProduct?.dateAdded ?? new Date().toISOString(),
      status,
    }

    onSave(product)
  }

  return (
    <form className="product-form" onSubmit={handleSubmit}>
      <div className="product-form-header">
        <div>
          <h2>{initialProduct ? 'Edit product' : 'Add new product'}</h2>
          <p>Enter the details of your product below.</p>
        </div>

        <button type="button" onClick={onCancel} aria-label="Close form">
          <X size={20} />
        </button>
      </div>

      <div className="product-form-image">
        {imageUrl ? (
          <img src={imageUrl} alt="Product preview" />
        ) : (
          <div className="product-form-image-empty">
            <ImagePlus size={30} />
            <span>No product photo selected</span>
          </div>
        )}
      </div>

      <div className="product-image-inputs">
        <label className="product-image-button">
          <ImagePlus size={17} />
          Choose image
          <input
            type="file"
            accept="image/*"
            onChange={(event) =>
              handleImageChange(event.target.files?.[0])
            }
          />
        </label>

        <label className="product-image-button">
          <Camera size={17} />
          Take photo
          <input
            type="file"
            accept="image/*"
            capture="environment"
            onChange={(event) =>
              handleImageChange(event.target.files?.[0])
            }
          />
        </label>

        {imageUrl && (
          <button
            type="button"
            className="product-remove-image"
            onClick={() => setImageUrl('')}
          >
            Remove photo
          </button>
        )}
      </div>

      <div className="product-form-fields">
        <label>
          Product name *
          <input
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Classic Leather Handbag"
            required
          />
        </label>

        <label>
          Description
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Describe your product..."
            rows={3}
          />
        </label>

        <label>
          Category *
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            required
          >
            <option value="Shoes">Shoes</option>
            <option value="Bags">Bags</option>
            <option value="Jewellery">Jewellery</option>
            <option value="Wooden Items">Wooden Items</option>
            <option value="Other">Other</option>
          </select>
        </label>

        <div className="product-form-price-fields">
          <label>
            Selling price (R) *
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={sellingPrice}
              onChange={(event) => setSellingPrice(event.target.value)}
              placeholder="0.00"
              required
            />
          </label>

          <label>
            Cost price (R)
            <input
              type="number"
              min="0"
              step="0.01"
              value={costPrice}
              onChange={(event) => setCostPrice(event.target.value)}
              placeholder="Optional"
            />
          </label>
        </div>

        <label>
          Status
          <select
            value={status}
            onChange={(event) =>
              setStatus(event.target.value as Product['status'])
            }
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </label>
      </div>

      <div className="product-form-actions">
        <button type="button" onClick={onCancel}>
          Cancel
        </button>

        <button type="submit">
          {initialProduct ? 'Save changes' : 'Add product'}
        </button>
      </div>
    </form>
  )
}

export default ProductForm
