
import { useState } from 'react'
import {
  Store as StoreIcon,
  X,
  Check,
  Plus,
  Trash2,
} from 'lucide-react'
import type { Store } from '../../types'

interface StoreFormProps {
  onSave: (store: Store) => void
  onCancel: () => void
  initialStore?: Store
}

const storeColors = [
  { name: 'Berry', value: '#8D315F' },
  { name: 'Rose', value: '#B86D8E' },
  { name: 'Cocoa', value: '#7D6854' },
  { name: 'Sage', value: '#486C63' },
  { name: 'Blue', value: '#596C91' },
  { name: 'Plum', value: '#75518B' },
  { name: 'Terracotta', value: '#B76C50' },
  { name: 'Charcoal', value: '#53515A' },
]

function StoreForm({
  onSave,
  onCancel,
  initialStore,
}: StoreFormProps) {
  const [name, setName] = useState(initialStore?.name ?? '')
  const [color, setColor] = useState(
    initialStore?.color ?? storeColors[0].value,
  )
  const [categories, setCategories] = useState<string[]>(
    initialStore?.categories ?? [],
  )
  const [categoryInput, setCategoryInput] = useState('')

  function addCategory() {
    const newCategory = categoryInput.trim()

    if (!newCategory) return

    const alreadyExists = categories.some(
      (category) =>
        category.toLowerCase() === newCategory.toLowerCase(),
    )

    if (alreadyExists) return

    setCategories((current) => [...current, newCategory])
    setCategoryInput('')
  }

  function updateCategory(index: number, value: string) {
    setCategories((current) =>
      current.map((category, categoryIndex) =>
        categoryIndex === index ? value : category,
      ),
    )
  }

  function removeCategory(index: number) {
    setCategories((current) =>
      current.filter((_, categoryIndex) => categoryIndex !== index),
    )
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const cleanedCategories = categories
      .map((category) => category.trim())
      .filter(Boolean)

    const uniqueCategories = cleanedCategories.filter(
      (category, index) =>
        cleanedCategories.findIndex(
          (item) => item.toLowerCase() === category.toLowerCase(),
        ) === index,
    )

    const updatedStore: Store = {
      id: initialStore?.id ?? crypto.randomUUID(),
      name: name.trim(),
      color,
      dateCreated: initialStore?.dateCreated ?? new Date().toISOString(),
      categories: uniqueCategories,
    }

    onSave(updatedStore)
  }

  return (
    <form className="store-form" onSubmit={handleSubmit}>
      <div className="store-form-header">
        <div>
          <h2>{initialStore ? 'Edit your store' : 'Create your store'}</h2>
          <p>
            {initialStore
              ? 'Update your shop details and categories.'
              : 'Give your little shop its own identity.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onCancel}
          aria-label="Close form"
        >
          <X size={20} />
        </button>
      </div>

      <div
        className="store-live-preview"
        style={{ '--store-color': color } as React.CSSProperties}
      >
        <div className="store-preview-awning">
          {Array.from({ length: 5 }, (_, index) => (
            <span key={index} />
          ))}
        </div>

        <div className="store-preview-front">
          <StoreIcon size={32} />
          <h3>{name.trim() || 'Your Little Shop'}</h3>
          <span>EST. {initialStore
            ? new Date(initialStore.dateCreated).getFullYear()
            : new Date().getFullYear()}</span>
        </div>
      </div>

      <div className="store-form-fields">
        <label>
          Store name *
          <input
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Charming Leather"
            maxLength={40}
            required
          />
        </label>

        <div className="store-color-section">
          <span>Choose your store colour</span>

          <div className="store-color-options">
            {storeColors.map((storeColor) => (
              <button
                key={storeColor.value}
                type="button"
                className={
                  color === storeColor.value
                    ? 'store-color-option selected'
                    : 'store-color-option'
                }
                style={{ backgroundColor: storeColor.value }}
                onClick={() => setColor(storeColor.value)}
                aria-label={`${storeColor.name} colour`}
                aria-pressed={color === storeColor.value}
                title={storeColor.name}
              >
                {color === storeColor.value && (
                  <Check size={19} color="#ffffff" />
                )}
              </button>
            ))}
          </div>

          <label className="custom-store-color">
            Or choose your own colour
            <input
              type="color"
              value={color}
              onChange={(event) => setColor(event.target.value)}
            />
          </label>
        </div>

        <div className="store-category-section">
          <div>
            <h3>Store categories</h3>
            <p>Add the types of products this store sells.</p>
          </div>

          <div className="store-category-input">
            <input
              type="text"
              value={categoryInput}
              onChange={(event) => setCategoryInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  addCategory()
                }
              }}
              placeholder="e.g. Shoes, Handbags, Jewellery"
              maxLength={30}
            />

            <button
              type="button"
              onClick={addCategory}
              disabled={!categoryInput.trim()}
            >
              <Plus size={17} />
              Add
            </button>
          </div>

          <div className="store-category-list">
            {categories.length > 0 ? (
              categories.map((category, index) => (
                <div className="store-category-item" key={index}>
                  <input
                    type="text"
                    value={category}
                    onChange={(event) =>
                      updateCategory(index, event.target.value)
                    }
                    maxLength={30}
                    aria-label={`Category ${index + 1}`}
                  />

                  <button
                    type="button"
                    onClick={() => removeCategory(index)}
                    aria-label={`Remove ${category}`}
                    title="Remove category"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))
            ) : (
              <p className="store-category-empty">
                No categories added yet. You can also add them later.
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="store-form-actions">
        <button type="button" onClick={onCancel}>
          Cancel
        </button>

        <button type="submit">
          <StoreIcon size={17} />
          {initialStore ? 'Save changes' : 'Create store'}
        </button>
      </div>
    </form>
  )
}

export default StoreForm
