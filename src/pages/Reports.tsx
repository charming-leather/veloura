
import { useMemo, useRef, useState } from 'react'
import {
  ArrowLeft,
  BarChart3,
  Banknote,
  CalendarDays,
  CreditCard,
  FileImage,
  FileText,
  Package,
  Store as StoreIcon,
  TrendingUp,
  Wallet,
} from 'lucide-react'
import { toPng } from 'html-to-image'
import { jsPDF } from 'jspdf'
import { useVeloura } from '../context/VelouraContext'
import type { DailySale, Store } from '../types'
import StoreCard from '../components/products/StoreCard'
import './Reports.css'

type ReportType = 'monthly' | 'yearly'
type ExportType = 'pdf' | 'png'

interface SalesTotals {
  revenue: number
  profit: number
  cash: number
  card: number
  items: number
  profitEntries: number
}

const monthNames = [
  'January', 'February', 'March', 'April',
  'May', 'June', 'July', 'August',
  'September', 'October', 'November', 'December',
]

function getCurrentMonth(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-ZA', {
    style: 'currency',
    currency: 'ZAR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}

function formatDate(value: string): string {
  return new Date(`${value}T12:00:00`).toLocaleDateString('en-ZA', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function getTotals(sales: DailySale[]): SalesTotals {
  return sales.reduce<SalesTotals>(
    (totals, sale) => {
      totals.revenue += sale.sellingPrice
      totals.items += 1

      if (sale.paymentMethod === 'cash') {
        totals.cash += sale.sellingPrice
      } else {
        totals.card += sale.sellingPrice
      }

      if (typeof sale.costPrice === 'number') {
        totals.profit += sale.sellingPrice - sale.costPrice
        totals.profitEntries += 1
      }

      return totals
    },
    {
      revenue: 0,
      profit: 0,
      cash: 0,
      card: 0,
      items: 0,
      profitEntries: 0,
    },
  )
}

function getFileName(storeName: string, period: string): string {
  const safeName = storeName.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '')
  return `Veloura-${safeName}-${period}`
}

function getStoreRgb(color: string): [number, number, number] {
  const hex = color.replace('#', '').trim()
  const expanded = hex.length === 3
    ? hex.split('').map((character) => character + character).join('')
    : hex

  if (!/^[0-9a-fA-F]{6}$/.test(expanded)) {
    return [195, 42, 121]
  }

  return [
    parseInt(expanded.slice(0, 2), 16),
    parseInt(expanded.slice(2, 4), 16),
    parseInt(expanded.slice(4, 6), 16),
  ]
}

function Reports() {
  const { stores, products, dailyLogbooks } = useVeloura()

  const [selectedStoreId, setSelectedStoreId] = useState<string | null>(null)
  const [reportType, setReportType] = useState<ReportType>('monthly')
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth)
  const [selectedYear, setSelectedYear] = useState(String(new Date().getFullYear()))
  const [exporting, setExporting] = useState<ExportType | null>(null)

  const reportRef = useRef<HTMLDivElement>(null)

  const selectedStore = stores.find((store) => store.id === selectedStoreId)

  const storeLogbooks = selectedStore
    ? dailyLogbooks.filter((logbook) => logbook.storeId === selectedStore.id)
    : []

  const periodLogbooks = useMemo(() => {
    if (reportType === 'monthly') {
      return storeLogbooks.filter((logbook) => logbook.date.startsWith(selectedMonth))
    }

    return storeLogbooks.filter((logbook) => logbook.date.startsWith(selectedYear))
  }, [storeLogbooks, reportType, selectedMonth, selectedYear])

  const periodSales = periodLogbooks.flatMap((logbook) => logbook.sales)
  const totals = getTotals(periodSales)

  const dailyBreakdown = periodLogbooks
    .map((logbook) => ({
      date: logbook.date,
      ...getTotals(logbook.sales),
    }))
    .sort((a, b) => a.date.localeCompare(b.date))

  const yearlyBreakdown = monthNames.map((month, index) => {
    const monthKey = `${selectedYear}-${String(index + 1).padStart(2, '0')}`
    const monthLogbooks = storeLogbooks.filter((logbook) =>
      logbook.date.startsWith(monthKey),
    )
    const monthSales = monthLogbooks.flatMap((logbook) => logbook.sales)

    return {
      month,
      ...getTotals(monthSales),
    }
  })

  const maximumDailyRevenue = Math.max(
    ...dailyBreakdown.map((day) => day.revenue),
    1,
  )

  const maximumMonthlyRevenue = Math.max(
    ...yearlyBreakdown.map((month) => month.revenue),
    1,
  )

  const availableYears = Array.from(
    new Set([
      String(new Date().getFullYear()),
      ...storeLogbooks.map((logbook) => logbook.date.slice(0, 4)),
    ]),
  ).sort((a, b) => Number(b) - Number(a))

  async function downloadReport(format: ExportType) {
    const element = reportRef.current

    if (!element || !selectedStore) return

    // Keep a stable store reference for the export functions.
    const store = selectedStore

    setExporting(format)

    try {
      const period = reportType === 'monthly' ? selectedMonth : selectedYear
      const fileName = getFileName(store.name, period)

      if (format === 'png') {
        const imageData = await toPng(element, {
          pixelRatio: 2,
          backgroundColor: '#100d11',
          cacheBust: true,
        })

        const link = document.createElement('a')
        link.download = `${fileName}.png`
        link.href = imageData
        link.click()

        return
      }

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      })

      const pageWidth = pdf.internal.pageSize.getWidth()
      const pageHeight = pdf.internal.pageSize.getHeight()
      const margin = 16
      const contentWidth = pageWidth - margin * 2
      const [red, green, blue] = getStoreRgb(store.color)

      const periodLabel = reportType === 'monthly'
        ? new Date(`${selectedMonth}-15T12:00:00`).toLocaleDateString('en-ZA', {
            month: 'long',
            year: 'numeric',
          })
        : `Full year ${selectedYear}`

      const rows = reportType === 'monthly'
        ? dailyBreakdown.map((day) => ({
            label: formatDate(day.date),
            items: day.items,
            cash: day.cash,
            card: day.card,
            revenue: day.revenue,
          }))
        : yearlyBreakdown.map((month) => ({
            label: month.month,
            items: month.items,
            cash: month.cash,
            card: month.card,
            revenue: month.revenue,
          }))

      let currentY = 0

      function addPageHeader(pageNumber: number) {
        if (pageNumber === 1) {
          pdf.setFillColor(25, 20, 27)
          pdf.rect(0, 0, pageWidth, 59, 'F')

          pdf.setFillColor(red, green, blue)
          pdf.rect(0, 0, 4, 59, 'F')

          pdf.setTextColor(237, 120, 181)
          pdf.setFont('helvetica', 'bold')
          pdf.setFontSize(9)
          pdf.text('VELOURA  /  BUSINESS REPORT', margin, 15)

          pdf.setTextColor(255, 255, 255)
          pdf.setFontSize(21)
          const storeLines = pdf.splitTextToSize(store.name, contentWidth)
          pdf.text(storeLines, margin, 26)

          const periodY = 26 + (storeLines.length - 1) * 8 + 8

          pdf.setFont('helvetica', 'normal')
          pdf.setFontSize(10)
          pdf.setTextColor(220, 210, 220)
          pdf.text(
            `${reportType === 'monthly' ? 'Monthly report' : 'Annual report'}  |  ${periodLabel}`,
            margin,
            periodY,
          )

          pdf.setFontSize(8)
          pdf.text(
            `Generated ${new Date().toLocaleDateString('en-ZA')}`,
            margin,
            52,
          )

          currentY = 72
        } else {
          pdf.setFillColor(25, 20, 27)
          pdf.rect(0, 0, pageWidth, 17, 'F')

          pdf.setTextColor(255, 255, 255)
          pdf.setFont('helvetica', 'bold')
          pdf.setFontSize(9)
          pdf.text(store.name, margin, 11)

          pdf.setFont('helvetica', 'normal')
          pdf.text(periodLabel, pageWidth - margin, 11, { align: 'right' })

          currentY = 27
        }
      }

      function addSectionHeading(title: string) {
        pdf.setTextColor(45, 36, 45)
        pdf.setFont('helvetica', 'bold')
        pdf.setFontSize(12)
        pdf.text(title, margin, currentY)

        currentY += 7
      }

      function addTableHeader() {
        pdf.setFillColor(48, 38, 48)
        pdf.roundedRect(margin, currentY, contentWidth, 10, 2, 2, 'F')

        pdf.setTextColor(255, 255, 255)
        pdf.setFont('helvetica', 'bold')
        pdf.setFontSize(7.5)

        pdf.text(reportType === 'monthly' ? 'DATE' : 'MONTH', margin + 3, currentY + 6.5)
        pdf.text('ITEMS', margin + 85, currentY + 6.5, { align: 'right' })
        pdf.text('CASH', margin + 112, currentY + 6.5, { align: 'right' })
        pdf.text('CARD', margin + 140, currentY + 6.5, { align: 'right' })
        pdf.text('REVENUE', pageWidth - margin - 3, currentY + 6.5, { align: 'right' })

        currentY += 13
      }

      addPageHeader(1)

      // Financial overview
      addSectionHeading('Financial overview')

      const metrics = [
        { label: 'TOTAL REVENUE', value: formatCurrency(totals.revenue) },
        { label: 'RECORDED PROFIT', value: formatCurrency(totals.profit) },
        { label: 'ITEMS SOLD', value: String(totals.items) },
        { label: 'CASH RECEIVED', value: formatCurrency(totals.cash) },
        { label: 'CARD RECEIVED', value: formatCurrency(totals.card) },
      ]

      const cardGap = 5
      const cardWidth = (contentWidth - cardGap) / 2
      const cardHeight = 20

      metrics.forEach((metric, index) => {
        const column = index % 2
        const row = Math.floor(index / 2)
        const x = margin + column * (cardWidth + cardGap)
        const y = currentY + row * (cardHeight + 4)

        pdf.setFillColor(248, 245, 248)
        pdf.setDrawColor(229, 221, 229)
        pdf.roundedRect(x, y, cardWidth, cardHeight, 2, 2, 'FD')

        pdf.setTextColor(130, 112, 130)
        pdf.setFont('helvetica', 'bold')
        pdf.setFontSize(7)
        pdf.text(metric.label, x + 4, y + 7)

        pdf.setTextColor(45, 36, 45)
        pdf.setFont('helvetica', 'bold')
        pdf.setFontSize(10)
        pdf.text(metric.value, x + 4, y + 15)
      })

      currentY += 3 * (cardHeight + 4) + 7

      pdf.setTextColor(120, 105, 120)
      pdf.setFont('helvetica', 'normal')
      pdf.setFontSize(7.5)

      const profitNote = `Profit is calculated from ${totals.profitEntries} sale${totals.profitEntries === 1 ? '' : 's'} with recorded cost prices.`
      pdf.text(profitNote, margin, currentY)

      currentY += 13

      // Sales breakdown
      addSectionHeading(
        reportType === 'monthly' ? 'Daily sales breakdown' : 'Monthly sales breakdown',
      )

      if (rows.length === 0) {
        pdf.setFillColor(248, 245, 248)
        pdf.roundedRect(margin, currentY, contentWidth, 22, 2, 2, 'F')
        pdf.setTextColor(120, 105, 120)
        pdf.setFont('helvetica', 'normal')
        pdf.setFontSize(9)
        pdf.text(
          'No sales were recorded during this reporting period.',
          margin + 5,
          currentY + 13,
        )
        currentY += 30
      } else {
        addTableHeader()

        rows.forEach((row, index) => {
          if (currentY > pageHeight - 28) {
            pdf.addPage()
            addPageHeader(pdf.getNumberOfPages())
            addTableHeader()
          }

          if (index % 2 === 0) {
            pdf.setFillColor(248, 245, 248)
            pdf.rect(margin, currentY - 3, contentWidth, 9, 'F')
          }

          pdf.setTextColor(55, 45, 55)
          pdf.setFont('helvetica', 'normal')
          pdf.setFontSize(7.5)

          pdf.text(row.label, margin + 3, currentY + 2.5)
          pdf.text(String(row.items), margin + 85, currentY + 2.5, { align: 'right' })
          pdf.text(formatCurrency(row.cash), margin + 112, currentY + 2.5, { align: 'right' })
          pdf.text(formatCurrency(row.card), margin + 140, currentY + 2.5, { align: 'right' })

          pdf.setFont('helvetica', 'bold')
          pdf.text(
            formatCurrency(row.revenue),
            pageWidth - margin - 3,
            currentY + 2.5,
            { align: 'right' },
          )

          currentY += 9
        })
      }

      // Payment summary
      if (currentY > pageHeight - 65) {
        pdf.addPage()
        addPageHeader(pdf.getNumberOfPages())
      }

      currentY += 8
      addSectionHeading('Payment summary')

      const paymentRows = [
        ['Cash received', formatCurrency(totals.cash)],
        ['Card received', formatCurrency(totals.card)],
        ['Total revenue', formatCurrency(totals.revenue)],
      ]

      paymentRows.forEach(([label, value], index) => {
        if (index === 2) {
          pdf.setDrawColor(red, green, blue)
          pdf.setLineWidth(0.5)
          pdf.line(margin, currentY - 3, pageWidth - margin, currentY - 3)
        }

        pdf.setTextColor(65, 53, 65)
        pdf.setFont('helvetica', index === 2 ? 'bold' : 'normal')
        pdf.setFontSize(9)
        pdf.text(label, margin + 2, currentY + 2)
        pdf.text(value, pageWidth - margin - 2, currentY + 2, { align: 'right' })

        currentY += 9
      })

      // Page numbers and footer
      const pageCount = pdf.getNumberOfPages()

      for (let page = 1; page <= pageCount; page++) {
        pdf.setPage(page)

        pdf.setDrawColor(225, 218, 225)
        pdf.setLineWidth(0.2)
        pdf.line(margin, pageHeight - 13, pageWidth - margin, pageHeight - 13)

        pdf.setTextColor(135, 120, 135)
        pdf.setFont('helvetica', 'normal')
        pdf.setFontSize(7)

        pdf.text('Generated by Veloura', margin, pageHeight - 7)
        pdf.text(
          `Page ${page} of ${pageCount}`,
          pageWidth - margin,
          pageHeight - 7,
          { align: 'right' },
        )
      }

      pdf.setProperties({
        title: `${store.name} - ${periodLabel} Sales Report`,
        subject: 'Business sales performance report',
        author: 'Veloura',
        creator: 'Veloura',
      })

      pdf.save(`${fileName}.pdf`)
    } catch (error) {
      console.error('Could not export report:', error)
      window.alert('The report could not be downloaded. Please try again.')
    } finally {
      setExporting(null)
    }
  }

  function openStore(store: Store) {
    setSelectedStoreId(store.id)
  }

  function returnToStores() {
    setSelectedStoreId(null)
  }

  return (
    <section className="reports-page">
      {!selectedStore ? (
        <>
          <header className="reports-header">
            <div>
              <p className="reports-eyebrow">YOUR BUSINESS AT A GLANCE</p>
              <h1>Reports</h1>
              <p>Select a shop to explore its monthly and yearly sales performance.</p>
            </div>

            <div className="reports-header-icon">
              <BarChart3 size={27} />
            </div>
          </header>

          <div className="reports-section-heading">
            <div>
              <h2>Your shops</h2>
              <p>Choose a shop to view its reports.</p>
            </div>
            <span>{stores.length} {stores.length === 1 ? 'shop' : 'shops'}</span>
          </div>

          {stores.length > 0 ? (
            <div className="reports-store-grid">
              {stores.map((store) => (
                <StoreCard
                  key={store.id}
                  store={store}
                  productCount={products.filter(
                    (product) => product.storeId === store.id,
                  ).length}
                  onOpen={openStore}
                  onEdit={() => undefined}
                />
              ))}
            </div>
          ) : (
            <div className="reports-empty">
              <StoreIcon size={35} />
              <h3>No shops yet</h3>
              <p>Create your first shop in Products. It will appear here automatically.</p>
            </div>
          )}
        </>
      ) : (
        <>
          <header className="reports-header reports-store-header">
            <div>
              <button
                type="button"
                className="reports-back-button"
                onClick={returnToStores}
              >
                <ArrowLeft size={17} />
                All shops
              </button>

              <p className="reports-eyebrow">SHOP PERFORMANCE</p>
              <h1>{selectedStore.name}</h1>
              <p>Review this shop's sales performance and download its reports.</p>
            </div>

            <div
              className="reports-header-icon"
              style={{ '--report-store-color': selectedStore.color } as React.CSSProperties}
            >
              <StoreIcon size={27} />
            </div>
          </header>

          <div className="reports-controls">
            <div className="reports-type-switch">
              <button
                type="button"
                className={reportType === 'monthly' ? 'active' : ''}
                onClick={() => setReportType('monthly')}
              >
                <CalendarDays size={17} />
                Monthly
              </button>

              <button
                type="button"
                className={reportType === 'yearly' ? 'active' : ''}
                onClick={() => setReportType('yearly')}
              >
                <TrendingUp size={17} />
                Full year
              </button>
            </div>

            <div className="reports-period-control">
              {reportType === 'monthly' ? (
                <label>
                  <span>Choose month</span>
                  <input
                    type="month"
                    value={selectedMonth}
                    onChange={(event) => setSelectedMonth(event.target.value)}
                  />
                </label>
              ) : (
                <label>
                  <span>Choose year</span>
                  <select
                    value={selectedYear}
                    onChange={(event) => setSelectedYear(event.target.value)}
                  >
                    {availableYears.map((year) => (
                      <option key={year} value={year}>{year}</option>
                    ))}
                  </select>
                </label>
              )}
            </div>
          </div>

          <div className="reports-download-actions">
            <span>Download this report</span>

            <div>
              <button
                type="button"
                onClick={() => downloadReport('pdf')}
                disabled={exporting !== null}
              >
                <FileText size={17} />
                {exporting === 'pdf' ? 'Preparing PDF...' : 'PDF'}
              </button>

              <button
                type="button"
                onClick={() => downloadReport('png')}
                disabled={exporting !== null}
              >
                <FileImage size={17} />
                {exporting === 'png' ? 'Preparing image...' : 'Image'}
              </button>
            </div>
          </div>

          <div
            className="reports-document"
            ref={reportRef}
            style={{ '--report-store-color': selectedStore.color } as React.CSSProperties}
          >
            <div className="reports-document-header">
              <div>
                <p className="reports-eyebrow">VELOURA BUSINESS REPORT</p>
                <h2>{selectedStore.name}</h2>
                <p>
                  {reportType === 'monthly'
                    ? new Date(`${selectedMonth}-15T12:00:00`).toLocaleDateString('en-ZA', {
                        month: 'long',
                        year: 'numeric',
                      })
                    : `Full year ${selectedYear}`}
                </p>
              </div>

              <div className="reports-document-mark">
                <BarChart3 size={25} />
              </div>
            </div>

            <div className="reports-metrics-grid">
              <div className="reports-metric-card">
                <div className="reports-metric-icon"><Wallet size={19} /></div>
                <span>Total revenue</span>
                <strong>{formatCurrency(totals.revenue)}</strong>
              </div>

              <div className="reports-metric-card">
                <div className="reports-metric-icon"><TrendingUp size={19} /></div>
                <span>Recorded profit</span>
                <strong>{formatCurrency(totals.profit)}</strong>
                <small>Based on {totals.profitEntries} sales with cost prices</small>
              </div>

              <div className="reports-metric-card">
                <div className="reports-metric-icon"><Package size={19} /></div>
                <span>Items sold</span>
                <strong>{totals.items}</strong>
              </div>

              <div className="reports-metric-card">
                <div className="reports-metric-icon"><Banknote size={19} /></div>
                <span>Cash received</span>
                <strong>{formatCurrency(totals.cash)}</strong>
              </div>

              <div className="reports-metric-card">
                <div className="reports-metric-icon"><CreditCard size={19} /></div>
                <span>Card received</span>
                <strong>{formatCurrency(totals.card)}</strong>
              </div>
            </div>

            <section className="reports-document-section">
              <div className="reports-section-heading">
                <div>
                  <h3>{reportType === 'monthly' ? 'Daily sales breakdown' : 'Monthly sales breakdown'}</h3>
                  <p>
                    {reportType === 'monthly'
                      ? 'Revenue recorded on each day.'
                      : 'Revenue recorded across the year.'}
                  </p>
                </div>
              </div>

              {reportType === 'monthly' ? (
                dailyBreakdown.length > 0 ? (
                  <div className="reports-breakdown-list">
                    {dailyBreakdown.map((day) => (
                      <div className="reports-breakdown-row" key={day.date}>
                        <div className="reports-breakdown-label">
                          <strong>{formatDate(day.date)}</strong>
                          <span>{day.items} {day.items === 1 ? 'item' : 'items'} sold</span>
                        </div>

                        <div className="reports-breakdown-bar-area">
                          <div className="reports-breakdown-track">
                            <div
                              className="reports-breakdown-fill"
                              style={{ width: `${(day.revenue / maximumDailyRevenue) * 100}%` }}
                            />
                          </div>
                        </div>

                        <strong className="reports-breakdown-amount">
                          {formatCurrency(day.revenue)}
                        </strong>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="reports-no-data">
                    No sales were recorded for this month.
                  </div>
                )
              ) : (
                <div className="reports-breakdown-list">
                  {yearlyBreakdown.map((month) => (
                    <div className="reports-breakdown-row" key={month.month}>
                      <div className="reports-breakdown-label">
                        <strong>{month.month}</strong>
                        <span>{month.items} {month.items === 1 ? 'item' : 'items'} sold</span>
                      </div>

                      <div className="reports-breakdown-bar-area">
                        <div className="reports-breakdown-track">
                          <div
                            className="reports-breakdown-fill"
                            style={{ width: `${(month.revenue / maximumMonthlyRevenue) * 100}%` }}
                          />
                        </div>
                      </div>

                      <strong className="reports-breakdown-amount">
                        {formatCurrency(month.revenue)}
                      </strong>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="reports-payment-summary">
              <h3>Payment summary</h3>
              <div>
                <span><Banknote size={17} /> Cash</span>
                <strong>{formatCurrency(totals.cash)}</strong>
              </div>
              <div>
                <span><CreditCard size={17} /> Card</span>
                <strong>{formatCurrency(totals.card)}</strong>
              </div>
              <div className="reports-payment-total">
                <span>Total revenue</span>
                <strong>{formatCurrency(totals.revenue)}</strong>
              </div>
            </section>

            <footer className="reports-document-footer">
              <span>Generated by Veloura</span>
              <span>{new Date().toLocaleDateString('en-ZA')}</span>
            </footer>
          </div>
        </>
      )}
    </section>
  )
}

export default Reports
