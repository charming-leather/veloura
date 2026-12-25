
import {
  ArrowDownRight,
  ArrowUpRight,
  CreditCard,
  Plus,
  ShoppingBag,
  TrendingUp,
  Wallet,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

import StatCard from '../components/ui/StatCard'
import SalesChart from '../components/ui/SalesChart'

type PaymentMethod = 'Cash' | 'Card'

interface Sale {
  reference: string
  product: string
  date: string
  payment: PaymentMethod
  amount: number
  profit: number
  items: number
}

// Temporary sample data. This will later come from Supabase.
const sampleSales: Sale[] = [
  { reference: '#001', product: 'Leather Wallets', date: '2026-01-31', payment: 'Cash', amount: 2500, profit: 875, items: 8 },
  { reference: '#002', product: 'Handmade Bags', date: '2026-02-28', payment: 'Card', amount: 3100, profit: 1085, items: 9 },
  { reference: '#003', product: 'Jewellery', date: '2026-03-31', payment: 'Cash', amount: 2800, profit: 980, items: 8 },
  { reference: '#004', product: 'Custom Shoes', date: '2026-04-30', payment: 'Card', amount: 4200, profit: 1470, items: 12 },
  { reference: '#005A', product: 'Leather Accessories', date: '2026-05-31', payment: 'Cash', amount: 3800, profit: 1330, items: 10 },
  { reference: '#006A', product: 'Handmade Items', date: '2026-06-30', payment: 'Card', amount: 4500, profit: 1575, items: 12 },
  { reference: '#007A', product: 'Custom Sneakers', date: '2026-07-31', payment: 'Cash', amount: 3900, profit: 1365, items: 11 },
  { reference: '#008A', product: 'Leather Handbags', date: '2026-08-31', payment: 'Card', amount: 5200, profit: 1820, items: 14 },
  { reference: '#009', product: 'Jewellery Sets', date: '2026-09-30', payment: 'Cash', amount: 4100, profit: 1435, items: 12 },
  { reference: '#010', product: 'Wooden Decor', date: '2026-10-31', payment: 'Card', amount: 5600, profit: 1960, items: 16 },
  { reference: '#011', product: 'Leather Collection', date: '2026-11-30', payment: 'Cash', amount: 5100, profit: 1785, items: 18 },
  { reference: '#004A', product: 'Additional Sales', date: '2026-12-22', payment: 'Card', amount: 4000, profit: 1370, items: 5 },
  { reference: '#005', product: 'Leather Wallet', date: '2026-12-23', payment: 'Cash', amount: 450, profit: 157.5, items: 2 },
  { reference: '#006', product: 'Custom Sneakers', date: '2026-12-23', payment: 'Card', amount: 1450, profit: 507.5, items: 3 },
  { reference: '#007', product: 'Jewellery Set', date: '2026-12-24', payment: 'Cash', amount: 850, profit: 297.5, items: 3 },
  { reference: '#008', product: 'Leather Handbag', date: '2026-12-24', payment: 'Card', amount: 1250, profit: 437.5, items: 3 },
]

const formatCurrency = (amount: number) =>
  `R${amount.toLocaleString('en-ZA', {
    maximumFractionDigits: 2,
  })}`

const formatDate = (date: string) =>
  new Date(`${date}T12:00:00`).toLocaleDateString('en-ZA', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })

const getDateString = (date: Date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getPresetRange(period: string) {
  const today = new Date()
  const start = new Date(today)
  const end = new Date(today)

  switch (period) {
    case 'Today':
      break
    case 'Yesterday':
      start.setDate(start.getDate() - 1)
      end.setDate(end.getDate() - 1)
      break
    case 'This week':
      start.setDate(today.getDate() - today.getDay() + 1)
      break
    case 'This month':
      start.setDate(1)
      break
    case 'Last month':
      start.setMonth(today.getMonth() - 1, 1)
      end.setDate(0)
      break
    case 'This year':
      start.setMonth(0, 1)
      break
    default:
      break
  }

  return {
    from: getDateString(start),
    to: getDateString(end),
  }
}

function Dashboard() {
  const [period, setPeriod] = useState('This year')
  const [customFrom, setCustomFrom] = useState('2026-01-01')
  const [customTo, setCustomTo] = useState('2026-12-31')

  const dateRange =
    period === 'Custom'
      ? { from: customFrom, to: customTo }
      : getPresetRange(period)

  const filteredSales = useMemo(() => {
    if (dateRange.from > dateRange.to) return []

    return sampleSales.filter(
      (sale) =>
        sale.date >= dateRange.from &&
        sale.date <= dateRange.to,
    )
  }, [dateRange.from, dateRange.to])

  const totalRevenue = filteredSales.reduce(
    (total, sale) => total + sale.amount,
    0,
  )

  const totalProfit = filteredSales.reduce(
    (total, sale) => total + sale.profit,
    0,
  )

  const totalItems = filteredSales.reduce(
    (total, sale) => total + sale.items,
    0,
  )

  const cashTotal = filteredSales
    .filter((sale) => sale.payment === 'Cash')
    .reduce((total, sale) => total + sale.amount, 0)

  const cardTotal = filteredSales
    .filter((sale) => sale.payment === 'Card')
    .reduce((total, sale) => total + sale.amount, 0)

  const cashPercentage =
    totalRevenue > 0 ? (cashTotal / totalRevenue) * 100 : 0

  const cardPercentage =
    totalRevenue > 0 ? (cardTotal / totalRevenue) * 100 : 0

  const chartData = useMemo(() => {
    const grouped = new Map<string, number>()

    filteredSales.forEach((sale) => {
      const date = new Date(`${sale.date}T12:00:00`)
      const key =
        period === 'This year' || period === 'Last month'
          ? date.toLocaleDateString('en-ZA', { month: 'short' })
          : date.toLocaleDateString('en-ZA', {
              day: '2-digit',
              month: 'short',
            })

      grouped.set(key, (grouped.get(key) ?? 0) + sale.amount)
    })

    return Array.from(grouped, ([label, revenue]) => ({
      month: label,
      revenue,
    }))
  }, [filteredSales, period])

  const recentSales = [...filteredSales]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 4)

  const salesGoal = 71000
  const currentSales = 52800
  const goalPercentage = Math.min(
    (currentSales / salesGoal) * 100,
    100,
  )

  const handlePeriodChange = (
    event: React.ChangeEvent<HTMLSelectElement>,
  ) => {
    setPeriod(event.target.value)
  }

  return (
    <div className="page-container dashboard-page">
      <header className="page-header dashboard-header">
        <div>
          <p className="eyebrow">VELOURA WORKSPACE</p>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-description">
            Here's what's happening with your business.
          </p>
        </div>

        <Link to="/sales" className="btn btn-primary">
          <Plus size={18} />
          Add a sale
        </Link>
      </header>

      {/* Dashboard date filter */}
      <section className="dashboard-filter">
        <div className="filter-heading">
          <span className="filter-title">Sales overview</span>
          <span className="filter-subtitle">
            Choose the period you want to view
          </span>
        </div>

        <div className="filter-controls">
          <select
            className="form-select date-period-select"
            value={period}
            onChange={handlePeriodChange}
            aria-label="Select sales date period"
          >
            <option value="Today">Today</option>
            <option value="Yesterday">Yesterday</option>
            <option value="This week">This week</option>
            <option value="This month">This month</option>
            <option value="Last month">Last month</option>
            <option value="This year">This year</option>
            <option value="Custom">Custom date range</option>
          </select>

          {period === 'Custom' && (
            <div className="custom-date-fields">
              <label className="date-field">
                <span>From</span>
                <input
                  className="form-input"
                  type="date"
                  value={customFrom}
                  max={customTo}
                  onChange={(event) => setCustomFrom(event.target.value)}
                />
              </label>

              <label className="date-field">
                <span>To</span>
                <input
                  className="form-input"
                  type="date"
                  value={customTo}
                  min={customFrom}
                  onChange={(event) => setCustomTo(event.target.value)}
                />
              </label>
            </div>
          )}
        </div>
      </section>

      {/* Summary cards */}
      <section className="dashboard-stats">
        <StatCard
          title="Total revenue"
          value={formatCurrency(totalRevenue)}
          description="Revenue for selected period"
          icon={<Wallet size={20} />}
          accent="#ed78b5"
        />

        <StatCard
          title="Total profit"
          value={formatCurrency(totalProfit)}
          description="Based on sample cost data"
          icon={<TrendingUp size={20} />}
          accent="#62c99a"
        />

        <StatCard
          title="Items sold"
          value={totalItems.toLocaleString('en-ZA')}
          description="Items across selected sales"
          icon={<ShoppingBag size={20} />}
          accent="#b99aff"
        />

        <StatCard
          title="Transactions"
          value={filteredSales.length.toString()}
          description="Recorded sales in this period"
          icon={<CreditCard size={20} />}
          accent="#e9b76c"
        />
      </section>

      {/* Chart and payment breakdown */}
      <section className="dashboard-middle">
        <SalesChart data={chartData} />

        <div className="dashboard-panel payment-panel">
          <div className="panel-heading">
            <div>
              <h2>Payment methods</h2>
              <p>Revenue by payment type</p>
            </div>
          </div>

          <div className="payment-total">
            <span>Total collected</span>
            <strong>{formatCurrency(totalRevenue)}</strong>
          </div>

          <div className="payment-bar">
            <div
              className="payment-cash"
              style={{ width: `${cashPercentage}%` }}
            />
            <div
              className="payment-card"
              style={{ width: `${cardPercentage}%` }}
            />
          </div>

          <div className="payment-item">
            <div className="payment-label">
              <span className="payment-dot cash-dot" />
              Cash
            </div>
            <div className="payment-amount">
              <strong>{formatCurrency(cashTotal)}</strong>
              <span>{cashPercentage.toFixed(0)}%</span>
            </div>
          </div>

          <div className="payment-item">
            <div className="payment-label">
              <span className="payment-dot card-dot" />
              Card
            </div>
            <div className="payment-amount">
              <strong>{formatCurrency(cardTotal)}</strong>
              <span>{cardPercentage.toFixed(0)}%</span>
            </div>
          </div>
        </div>
      </section>

      {/* Monthly sales goal stays independent of the date filter */}
      <section className="dashboard-panel goal-panel">
        <div className="goal-content">
          <div>
            <p className="eyebrow">YOUR SALES TARGET</p>
            <h2>Monthly sales goal</h2>
            <p>Keep going! You're making progress.</p>
          </div>

          <div className="goal-percentage">
            {goalPercentage.toFixed(0)}%
          </div>
        </div>

        <div className="goal-progress-track">
          <div
            className="goal-progress-fill"
            style={{ width: `${goalPercentage}%` }}
          />
        </div>

        <div className="goal-footer">
          <span>
            <strong>{formatCurrency(currentSales)}</strong> achieved
          </span>
          <span>Target: {formatCurrency(salesGoal)}</span>
        </div>

        <p className="goal-remaining">
          {formatCurrency(salesGoal - currentSales)} remaining
          to reach your target.
        </p>
      </section>

      {/* Recent sales */}
      <section className="dashboard-panel recent-sales-panel">
        <div className="panel-heading">
          <div>
            <h2>Recent sales</h2>
            <p>Your latest recorded transactions</p>
          </div>

          <Link to="/sales" className="text-link">
            View all
            <ArrowUpRight size={15} />
          </Link>
        </div>

        <div className="sales-table-wrapper">
          <table className="sales-table">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Product</th>
                <th>Date</th>
                <th>Payment</th>
                <th>Amount</th>
              </tr>
            </thead>

            <tbody>
              {recentSales.map((sale) => (
                <tr key={sale.reference}>
                  <td className="sale-reference">{sale.reference}</td>
                  <td>{sale.product}</td>
                  <td>{formatDate(sale.date)}</td>
                  <td>
                    <span
                      className={`payment-badge ${
                        sale.payment === 'Cash'
                          ? 'cash-badge'
                          : 'card-badge'
                      }`}
                    >
                      {sale.payment}
                    </span>
                  </td>
                  <td className="sale-amount">
                    {formatCurrency(sale.amount)}
                  </td>
                </tr>
              ))}

              {recentSales.length === 0 && (
                <tr>
                  <td colSpan={5} className="empty-sales">
                    No sales found for this period.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Quick actions */}
      <section className="quick-actions">
        <Link to="/products" className="quick-action-card">
          <ShoppingBag size={19} />
          <span>Add a product</span>
          <ArrowUpRight size={16} />
        </Link>

        <Link to="/daily-logger" className="quick-action-card">
          <Wallet size={19} />
          <span>Daily sales logger</span>
          <ArrowDownRight size={16} />
        </Link>
      </section>
    </div>
  )
}

export default Dashboard
