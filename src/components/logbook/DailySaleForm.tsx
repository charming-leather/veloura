import { playCashSound } from '../../services/soundManager'
import { useState, type FormEvent } from 'react'
import { Plus, X } from 'lucide-react'
import type { DailySale, PaymentMethod } from '../../types'

interface DailySaleFormProps {
  categories: string[]
  onSave: (sale: DailySale) => void
}

function DailySaleForm({ categories, onSave }: DailySaleFormProps) {
  const [itemName, setItemName] = useState('')
  const [category, setCategory] = useState('')
  const [customCategory, setCustomCategory] = useState('')
  const [sellingPrice, setSellingPrice] = useState('')
  const [costPrice, setCostPrice] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash')
  const [note, setNote] = useState('')
  const [showCustomCategory, setShowCustomCategory] = useState(false)

  function resetForm() {
    setItemName('')
    setCategory('')
    setCustomCategory('')
    setSellingPrice('')
    setCostPrice('')
    setPaymentMethod('cash')
    setNote('')
    setShowCustomCategory(false)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const finalCategory = showCustomCategory
      ? customCategory.trim()
      : category.trim()

    const price = Number(sellingPrice)
    const cost = costPrice.trim() === '' ? undefined : Number(costPrice)

    if (
      !itemName.trim() ||
      !finalCategory ||
      !sellingPrice.trim() ||
      !Number.isFinite(price) ||
      price <= 0 ||
      (cost !== undefined && (!Number.isFinite(cost) || cost < 0))
    ) {
      return
    }

    const newSale: DailySale = {
      id: crypto.randomUUID(),
      itemName: itemName.trim(),
      category: finalCategory,
      sellingPrice: price,
      ...(cost !== undefined ? { costPrice: cost } : {}),
      paymentMethod,
      ...(note.trim() ? { note: note.trim() } : {}),
      createdAt: new Date().toISOString(),
    }

    onSave(newSale)
    playCashSound()
    resetForm()
  }

  return (
    <form className="daily-sale-form" onSubmit={handleSubmit}>
      <div className="daily-sale-form-heading">
        <div>
          <span className="page-eyebrow">NEW ENTRY</span>
          <h2>Record a sale</h2>
          <p>Add each sold item to today's logbook.</p>
        </div>

        <button
          type="button"
          className="sale-form-reset"
          onClick={resetForm}
          aria-label="Clear sale form"
        >
          <X size={19} />
        </button>
      </div>

      <div className="sale-form-grid">
        <label className="sale-form-field sale-form-full">
          <span>Item name *</span>
          <input
            type="text"
            value={itemName}
            onChange={(event) => setItemName(event.target.value)}
            placeholder="e.g. Leather handbag"
            required
          />
        </label>

        <label className="sale-form-field sale-form-full">
          <span>Category *</span>
          <select
            value={showCustomCategory ? '__custom__' : category}
            onChange={(event) => {
              if (event.target.value === '__custom__') {
                setShowCustomCategory(true)
                setCategory('')
              } else {
                setShowCustomCategory(false)
                setCategory(event.target.value)
                setCustomCategory('')
              }
            }}
            required={!showCustomCategory}
          >
            <option value="">Choose a category</option>
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
            <option value="__custom__">+ Type a new category</option>
          </select>
        </label>

        {showCustomCategory && (
          <label className="sale-form-field sale-form-full">
            <span>New category *</span>
            <input
              type="text"
              value={customCategory}
              onChange={(event) => setCustomCategory(event.target.value)}
              placeholder="Type category name"
              required
              autoFocus
            />
          </label>
        )}

        <label className="sale-form-field">
          <span>Selling price (R) *</span>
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

        <label className="sale-form-field">
          <span>Cost price (R)</span>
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

      <div className="sale-form-field">
        <span>Payment method *</span>
        <div className="payment-method-options">
          <button
            type="button"
            className={paymentMethod === 'cash' ? 'payment-option active' : 'payment-option'}
            onClick={() => setPaymentMethod('cash')}
            aria-pressed={paymentMethod === 'cash'}
          >
            Cash
          </button>

          <button
            type="button"
            className={paymentMethod === 'card' ? 'payment-option active' : 'payment-option'}
            onClick={() => setPaymentMethod('card')}
            aria-pressed={paymentMethod === 'card'}
          >
            Card
          </button>
        </div>
      </div>

      <label className="sale-form-field">
        <span>Note (optional)</span>
        <textarea
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="e.g. Customer paid a deposit. Layby details..."
          rows={3}
        />
      </label>

      <button type="submit" className="save-daily-sale-button">
        <Plus size={19} />
        Add Sale to Logbook
      </button>
    </form>
  )
}

export default DailySaleForm
