
import { useRef, useState } from 'react'
import { FileImage, FileText, X } from 'lucide-react'
import { toPng } from 'html-to-image'
import { jsPDF } from 'jspdf'
import type { DailyLogbook, DailySale, Store } from '../../types'

interface DailySalesReportProps {
  store: Store
  logbook: DailyLogbook
  onClose: () => void
}

const currency = new Intl.NumberFormat('en-ZA', {
  style: 'currency',
  currency: 'ZAR',
})

function formatDate(date: string) {
  return new Intl.DateTimeFormat('en-ZA', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(`${date}T00:00:00`))
}

function formatTime(date: string) {
  return new Intl.DateTimeFormat('en-ZA', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date))
}

/**
 * Captures the complete report, including content outside the scroll area.
 */
async function captureFullReport(element: HTMLDivElement) {
  const width = element.scrollWidth
  const height = element.scrollHeight

  return toPng(element, {
    pixelRatio: 2,
    backgroundColor: '#ffffff',
    cacheBust: true,
    width,
    height,
    style: {
      width: `${width}px`,
      height: `${height}px`,
      maxHeight: 'none',
      overflow: 'visible',
    },
  })
}

function DailySalesReport({
  store,
  logbook,
  onClose,
}: DailySalesReportProps) {
  const reportRef = useRef<HTMLDivElement>(null)
  const [downloading, setDownloading] = useState<'pdf' | 'png' | null>(null)

  const sales = logbook.sales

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

  const reportStatus =
    logbook.status === 'locked'
      ? 'LOCKED'
      : logbook.status === 'closed'
        ? 'CLOSED'
        : 'OPEN'

  const fileName = `Veloura-${store.name.replace(/[^a-z0-9]/gi, '-')}-${logbook.date}`

  async function downloadPng() {
    if (!reportRef.current) return

    setDownloading('png')

    try {
      const dataUrl = await captureFullReport(reportRef.current)

      const link = document.createElement('a')
      link.download = `${fileName}.png`
      link.href = dataUrl
      link.click()
    } catch (error) {
      console.error('Could not generate PNG report:', error)
      window.alert('Could not generate the image report. Please try again.')
    } finally {
      setDownloading(null)
    }
  }

  async function downloadPdf() {
    if (!reportRef.current) return

    setDownloading('pdf')

    try {
      const dataUrl = await captureFullReport(reportRef.current)

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      })

      const pageWidth = pdf.internal.pageSize.getWidth()
      const pageHeight = pdf.internal.pageSize.getHeight()
      const margin = 10

      const imageProperties = pdf.getImageProperties(dataUrl)

      const imageWidth = pageWidth - margin * 2
      const availablePageHeight = pageHeight - margin * 2
      const pixelsPerMm = imageProperties.width / imageWidth
      const pageSliceHeight = availablePageHeight * pixelsPerMm

      const image = new Image()
      image.src = dataUrl

      await new Promise<void>((resolve, reject) => {
        image.onload = () => resolve()
        image.onerror = () =>
          reject(new Error('Could not load report image.'))
      })

      let sourceY = 0
      let pageNumber = 0

      while (sourceY < image.height) {
        const sliceHeight = Math.min(
          pageSliceHeight,
          image.height - sourceY,
        )

        const canvas = document.createElement('canvas')
        canvas.width = image.width
        canvas.height = Math.ceil(sliceHeight)

        const context = canvas.getContext('2d')

        if (!context) {
          throw new Error('Could not create PDF page image.')
        }

        context.fillStyle = '#ffffff'
        context.fillRect(0, 0, canvas.width, canvas.height)

        context.drawImage(
          image,
          0,
          sourceY,
          image.width,
          sliceHeight,
          0,
          0,
          image.width,
          sliceHeight,
        )

        const pageImage = canvas.toDataURL('image/png')

        if (pageNumber > 0) {
          pdf.addPage()
        }

        const sliceHeightMm = sliceHeight / pixelsPerMm

        pdf.addImage(
          pageImage,
          'PNG',
          margin,
          margin,
          imageWidth,
          sliceHeightMm,
        )

        sourceY += sliceHeight
        pageNumber++
      }

      pdf.save(`${fileName}.pdf`)
    } catch (error) {
      console.error('Could not generate PDF report:', error)
      window.alert('Could not generate the PDF report. Please try again.')
    } finally {
      setDownloading(null)
    }
  }

  return (
    <div className="report-overlay">
      <div className="report-modal">
        <div className="report-modal-heading">
          <div>
            <span className="page-eyebrow">VELOURA REPORTS</span>
            <h2>Daily sales report</h2>
            <p>Download a copy of this day's sales records.</p>
          </div>

          <button
            type="button"
            className="report-close-button"
            onClick={onClose}
            aria-label="Close report"
          >
            <X size={21} />
          </button>
        </div>

        <div className="report-download-actions">
          <button
            type="button"
            className="report-download-button report-pdf-button"
            onClick={downloadPdf}
            disabled={downloading !== null}
          >
            <FileText size={19} />
            {downloading === 'pdf' ? 'Preparing PDF...' : 'Download PDF'}
          </button>

          <button
            type="button"
            className="report-download-button report-png-button"
            onClick={downloadPng}
            disabled={downloading !== null}
          >
            <FileImage size={19} />
            {downloading === 'png' ? 'Preparing image...' : 'Download PNG'}
          </button>
        </div>

        <div className="daily-report-paper" ref={reportRef}>
          <header className="daily-report-header">
            <div className="daily-report-brand">
              <span className="daily-report-logo">V</span>
              <div>
                <strong>VELOURA</strong>
                <small>SALES MANAGEMENT</small>
              </div>
            </div>

            <span
              className={`daily-report-status report-status-${logbook.status}`}
            >
              {reportStatus}
            </span>
          </header>

          <div
            className="daily-report-store-banner"
            style={{ borderLeftColor: store.color }}
          >
            <span>DAILY SALES STATEMENT</span>
            <h1>{store.name}</h1>
            <p>{formatDate(logbook.date)}</p>
          </div>

          <div className="daily-report-total">
            <span>TOTAL REVENUE</span>
            <strong>{currency.format(totalRevenue)}</strong>
            <small>{sales.length} sales recorded</small>
          </div>

          <div className="daily-report-summary">
            <div>
              <span>Cash received</span>
              <strong>{currency.format(cashTotal)}</strong>
            </div>

            <div>
              <span>Card payments</span>
              <strong>{currency.format(cardTotal)}</strong>
            </div>

            <div>
              <span>Items sold</span>
              <strong>{sales.length}</strong>
            </div>

            {salesWithCost.length > 0 && (
              <div>
                <span>Known profit</span>
                <strong>{currency.format(knownProfit)}</strong>
              </div>
            )}
          </div>

          <div className="daily-report-table-section">
            <h2>Sales entries</h2>

            <table className="daily-report-table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Item</th>
                  <th>Category</th>
                  <th>Payment</th>
                  <th className="report-number">Selling price</th>
                  <th className="report-number">Cost</th>
                  <th className="report-number">Profit</th>
                </tr>
              </thead>

              <tbody>
                {sales.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="report-no-sales">
                      No sales were recorded on this day.
                    </td>
                  </tr>
                ) : (
                  [...sales].reverse().map((sale: DailySale) => (
                    <tr key={sale.id}>
                      <td>{formatTime(sale.createdAt)}</td>
                      <td>
                        <strong>{sale.itemName}</strong>
                        {sale.note && (
                          <small className="report-sale-note">
                            {sale.note}
                          </small>
                        )}
                      </td>
                      <td>{sale.category}</td>
                      <td>
                        {sale.paymentMethod === 'cash' ? 'Cash' : 'Card'}
                      </td>
                      <td className="report-number">
                        {currency.format(sale.sellingPrice)}
                      </td>
                      <td className="report-number">
                        {sale.costPrice !== undefined
                          ? currency.format(sale.costPrice)
                          : '—'}
                      </td>
                      <td className="report-number">
                        {sale.costPrice !== undefined
                          ? currency.format(
                              sale.sellingPrice - sale.costPrice,
                            )
                          : '—'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <footer className="daily-report-footer">
            <div>
              <strong>VELOURA</strong>
              <span>Your business, beautifully organised.</span>
            </div>

            <small>
              Generated on{' '}
              {new Intl.DateTimeFormat('en-ZA', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              }).format(new Date())}
            </small>

            <div className="daily-report-powered">
              <span>
                Powered by{' '}
                <strong className="skyiq-wordmark">
                  <span className="skyiq-sky">Sky</span>
                  <span className="skyiq-i">I</span>
                  <span className="skyiq-q">Q</span>
                </strong>
              </span>
            </div>
          </footer>
        </div>
      </div>
    </div>
  )
}

export default DailySalesReport
