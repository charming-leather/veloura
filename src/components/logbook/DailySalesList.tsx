
import { useState } from 'react'
import type { DailySale } from '../../types'

interface DailySalesListProps {
  sales: DailySale[]
}

const currency = new Intl.NumberFormat('en-ZA', {
  style: 'currency',
  currency: 'ZAR',
})

function DailySalesList({ sales }: DailySalesListProps) {
  const [selectedSaleId, setSelectedSaleId] = useState<string | null>(null)

  const totalRevenue = sales.reduce(
    (total, sale) => total + sale.sellingPrice,
    0,
  )

  const cashTotal = sales
    .filter((sale) => sale.paymentMethod === 'cash')
    .reduce((total, sale) => total + sale.sellingPrice, 0)

  const cardTotal = sales
    .filter((sale) => sale.paymentMethod === 'card')
    .reduce((total, sale) => total + sale.sellingPrice, 0)

  const salesWithCost = sales.filter(
    (sale) => sale.costPrice !== undefined,
  )

  const knownProfit = salesWithCost.reduce(
    (total, sale) => total + sale.sellingPrice - sale.costPrice!,
    0,
  )

  return (
    <section className="daily-sales-section">
      <div className="daily-sales-section-heading">
        <div>
          <span className="page-eyebrow">TODAY'S RECORDS</span>
          <h2>Sales entries</h2>
        </div>

        <span className="daily-sales-count">
          {sales.length} {sales.length === 1 ? 'sale' : 'sales'}
        </span>
      </div>

      <div className="daily-sales-summary">
        <div className="daily-summary-card daily-summary-main">
          <span>Total revenue</span>
          <strong>{currency.format(totalRevenue)}</strong>
        </div>

        <div className="daily-summary-card">
          <span>Cash received</span>
          <strong>{currency.format(cashTotal)}</strong>
        </div>

        <div className="daily-summary-card">
          <span>Card payments</span>
          <strong>{currency.format(cardTotal)}</strong>
        </div>

        <div className="daily-summary-card">
          <span>Items sold</span>
          <strong>{sales.length}</strong>
        </div>

        {salesWithCost.length > 0 && (
          <div className="daily-summary-card daily-summary-profit">
            <span>Known profit</span>
            <strong>{currency.format(knownProfit)}</strong>
            <small>
              Based on {salesWithCost.length} entries with cost prices
            </small>
          </div>
        )}
      </div>

      <div className="daily-sales-list">
        {sales.length === 0 ? (
          <div className="daily-sales-empty">
            <h3>No sales recorded yet</h3>
            <p>Your sales entries will appear here as you add them.</p>
          </div>
        ) : (
          [...sales].reverse().map((sale) => (
            <article
              className={`daily-sale-entry ${
                selectedSaleId === sale.id
                  ? 'daily-sale-entry-selected'
                  : ''
              }`}
              key={sale.id}
              onClick={() => setSelectedSaleId(sale.id)}
              aria-label={`Select sale: ${sale.itemName}`}
              aria-pressed={selectedSaleId === sale.id}
              role="button"
              tabIndex={0}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  setSelectedSaleId(sale.id)
                }
              }}
            >
              <div className="daily-sale-entry-main">
                <div className="daily-sale-entry-details">
                  <h3>{sale.itemName}</h3>
                  <span>{sale.category}</span>
                </div>

                <strong className="daily-sale-entry-price">
                  {currency.format(sale.sellingPrice)}
                </strong>
              </div>

              <div className="daily-sale-entry-meta">
                <span
                  className={`daily-payment-badge payment-${sale.paymentMethod}`}
                >
                  {sale.paymentMethod === 'cash' ? 'Cash' : 'Card'}
                </span>

                {sale.costPrice !== undefined && (
                  <span className="daily-sale-profit">
                    Profit: {currency.format(sale.sellingPrice - sale.costPrice)}
                  </span>
                )}

                <time>
                  {new Intl.DateTimeFormat('en-ZA', {
                    hour: '2-digit',
                    minute: '2-digit',
                  }).format(new Date(sale.createdAt))}
                </time>
              </div>

              {sale.note && (
                <p className="daily-sale-entry-note">{sale.note}</p>
              )}
            </article>
          ))
        )}
      </div>
    </section>
  )
}

export default DailySalesList
