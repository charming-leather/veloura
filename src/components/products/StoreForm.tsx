
import { useState } from 'react'
import { Store as StoreIcon, X, Check } from 'lucide-react'
import type { Store } from '../../types'

interface StoreFormProps {
  onSave: (store: Store) => void
  onCancel: () => void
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

function StoreForm({ onSave, onCancel }: StoreFormProps) {
  const [name, setName] = useState('')
  const [color, setColor] = useState(storeColors[0].value)

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const newStore: Store = {
      id: crypto.randomUUID(),
      name: name.trim(),
      color,
      dateCreated: new Date().toISOString(),
    }

    onSave(newStore)
  }

  return (
    <form className="store-form" onSubmit={handleSubmit}>
      <div className="store-form-header">
        <div>
          <h2>Create your store</h2>
          <p>Give your little shop its own identity.</p>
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
          <span>EST. {new Date().getFullYear()}</span>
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
      </div>

      <div className="store-form-actions">
        <button type="button" onClick={onCancel}>
          Cancel
        </button>

        <button type="submit">
          <StoreIcon size={17} />
          Create store
        </button>
      </div>
    </form>
  )
}

export default StoreForm
