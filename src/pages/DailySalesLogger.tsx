
import { useState } from 'react'
import {
  ArrowLeft,
  BookMarked,
  BookOpen,
  ChevronRight,
  FileText,
  LockKeyhole,
  Plus,
  RotateCcw,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useVeloura } from '../context/VelouraContext'
import DailySaleForm from '../components/logbook/DailySaleForm'
import DailySalesList from '../components/logbook/DailySalesList'
import EndDaySummary from '../components/logbook/EndDaySummary'
import DailySalesReport from '../components/reports/DailySalesReport'

function getLocalDateString() {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function formatLogbookDate(date: string) {
  const localDate = new Date(`${date}T00:00:00`)

  return {
    weekday: new Intl.DateTimeFormat('en-ZA', {
      weekday: 'long',
    }).format(localDate),

    fullDate: new Intl.DateTimeFormat('en-ZA', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(localDate),
  }
}

function DailySalesLogger() {
  const {
    stores,
    dailyLogbooks,
    addDailyLogbook,
    addDailySale,
    closeDailyLogbook,
    reopenDailyLogbook,
  } = useVeloura()

  const [selectedStoreId, setSelectedStoreId] = useState<string | null>(null)
  const [selectedLogbookId, setSelectedLogbookId] = useState<string | null>(null)
  const [isReportOpen, setIsReportOpen] = useState(false)

  const selectedStore = stores.find(
    (store) => store.id === selectedStoreId,
  )

  const selectedLogbook = dailyLogbooks.find(
    (logbook) => logbook.id === selectedLogbookId,
  )

  function handleStartNewDay() {
    if (!selectedStore) return

    const today = getLocalDateString()

    const existingLogbook = dailyLogbooks.find(
      (logbook) =>
        logbook.storeId === selectedStore.id &&
        logbook.date === today,
    )

    if (existingLogbook) {
      setSelectedLogbookId(existingLogbook.id)
      return
    }

    const newLogbook = {
      id: crypto.randomUUID(),
      storeId: selectedStore.id,
      date: today,
      sales: [],
      status: 'open' as const,
    }

    addDailyLogbook(newLogbook)
    setSelectedLogbookId(newLogbook.id)
  }

  function handleCloseDay() {
    if (!selectedLogbook) return

    const confirmed = window.confirm(
      'Are you sure you want to close this day? You can reopen it later.',
    )

    if (!confirmed) return

    closeDailyLogbook(selectedLogbook.id, false)
  }

  function handleLockAndClose() {
    if (!selectedLogbook) return

    const confirmed = window.confirm(
      'Lock and close this day permanently? You will not be able to add, edit, delete or reopen its sales.',
    )

    if (!confirmed) return

    closeDailyLogbook(selectedLogbook.id, true)
  }

  function handleReopenDay() {
    if (!selectedLogbook) return

    const confirmed = window.confirm(
      'Reopen this day? You will be able to record sales again.',
    )

    if (!confirmed) return

    reopenDailyLogbook(selectedLogbook.id)
  }

  if (selectedStore) {
    const storeLogbooks = dailyLogbooks
      .filter((logbook) => logbook.storeId === selectedStore.id)
      .sort((a, b) => b.date.localeCompare(a.date))

    if (selectedLogbook) {
      const dateDetails = formatLogbookDate(selectedLogbook.date)

      return (
        <>
          <div className="page-container daily-logger-page">
            <button
              className="back-to-bookshelf"
              onClick={() => {
                setIsReportOpen(false)
                setSelectedLogbookId(null)
              }}
            >
              <ArrowLeft size={18} />
              Back to days
            </button>

            <div className="logbook-heading">
              <span
                className="logbook-heading-icon"
                style={{ backgroundColor: selectedStore.color }}
              >
                <BookOpen size={25} />
              </span>

              <div>
                <h1>{dateDetails.weekday}</h1>
                <p>{dateDetails.fullDate}</p>
              </div>
            </div>

            <button
              type="button"
              className="open-report-button"
              onClick={() => setIsReportOpen(true)}
            >
              <FileText size={19} />
              View and download report
            </button>

            {selectedLogbook.status === 'open' && (
              <DailySaleForm
                categories={selectedStore.categories ?? []}
                onSave={(sale) =>
                  addDailySale(selectedLogbook.id, sale)
                }
              />
            )}

            <DailySalesList sales={selectedLogbook.sales} />

            {selectedLogbook.status === 'open' && (
              <EndDaySummary
                onCloseDay={handleCloseDay}
                onLockAndClose={handleLockAndClose}
              />
            )}

            {selectedLogbook.status === 'closed' && (
              <div className="logbook-status-panel">
                <BookMarked size={30} />

                <h2>This day is closed</h2>

                <p>
                  Your sales are safely saved. Reopen this day if you need to
                  continue recording sales.
                </p>

                <button
                  type="button"
                  className="reopen-day-button"
                  onClick={handleReopenDay}
                >
                  <RotateCcw size={18} />
                  Reopen Day
                </button>
              </div>
            )}

            {selectedLogbook.status === 'locked' && (
              <div className="logbook-status-panel logbook-locked-panel">
                <LockKeyhole size={30} />

                <h2>This day is permanently locked</h2>

                <p>
                  This logbook is sealed. Its sales can still be viewed, but
                  normal changes are no longer allowed.
                </p>
              </div>
            )}
          </div>

          {isReportOpen && (
            <DailySalesReport
              store={selectedStore}
              logbook={selectedLogbook}
              onClose={() => setIsReportOpen(false)}
            />
          )}
        </>
      )
    }

    return (
      <div className="page-container daily-logger-page">
        <button
          className="back-to-bookshelf"
          onClick={() => setSelectedStoreId(null)}
        >
          <ArrowLeft size={18} />
          Back to bookshelf
        </button>

        <div className="logbook-heading">
          <span
            className="logbook-heading-icon"
            style={{ backgroundColor: selectedStore.color }}
          >
            <BookOpen size={25} />
          </span>

          <div>
            <h1>{selectedStore.name}</h1>
            <p>Your daily sales records</p>
          </div>
        </div>

        <button
          className="start-new-day-button"
          onClick={handleStartNewDay}
        >
          <Plus size={20} />
          Start a New Day
        </button>

        <div className="daily-list-section">
          <div className="daily-list-heading">
            <h2>Previous days</h2>
            <span>{storeLogbooks.length} recorded days</span>
          </div>

          {storeLogbooks.length === 0 ? (
            <div className="daily-list-empty">
              <BookMarked size={30} />
              <h3>Your logbook is empty</h3>
              <p>Start a new day to record your first sales.</p>
            </div>
          ) : (
            <div className="daily-list">
              {storeLogbooks.map((logbook) => {
                const dateDetails = formatLogbookDate(logbook.date)

                return (
                  <button
                    key={logbook.id}
                    className="daily-list-row"
                    onClick={() => setSelectedLogbookId(logbook.id)}
                  >
                    <span className="daily-date-details">
                      <strong>{dateDetails.weekday}</strong>
                      <span>{dateDetails.fullDate}</span>
                    </span>

                    <span className={`logbook-status status-${logbook.status}`}>
                      {logbook.status === 'open'
                        ? 'Open'
                        : logbook.status === 'closed'
                          ? 'Closed'
                          : 'Locked'}
                    </span>

                    <ChevronRight size={19} />
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="page-container daily-logger-page">
      <div className="daily-logger-header">
        <div>
          <span className="page-eyebrow">YOUR BUSINESS RECORDS</span>
          <h1>Daily Sales Logbook</h1>
          <p>
            Choose a book to open your store's daily sales records.
          </p>
        </div>
      </div>

      {stores.length === 0 ? (
        <div className="bookshelf-empty">
          <BookOpen size={42} />
          <h2>Your bookshelf is waiting</h2>
          <p>Create your first store to give it a sales logbook.</p>

          <Link to="/products" className="bookshelf-create-link">
            Create a store
          </Link>
        </div>
      ) : (
        <div className="bookshelf-section">
          <div className="bookshelf-label">
            <h2>Your collection</h2>
            <span>
              {stores.length} {stores.length === 1 ? 'book' : 'books'}
            </span>
          </div>

          <div className="bookshelf">
            <div className="bookshelf-books">
              {stores.map((store) => {
                const recordedDays = dailyLogbooks.filter(
                  (logbook) => logbook.storeId === store.id,
                ).length

                return (
                  <button
                    key={store.id}
                    className="sales-book"
                    onClick={() => {
                      setSelectedStoreId(store.id)
                      setSelectedLogbookId(null)
                    }}
                  >
                    <span
                      className="sales-book-cover"
                      style={{ backgroundColor: store.color }}
                    >
                      <span className="sales-book-decoration" />
                      <BookOpen size={27} />
                      <strong>{store.name}</strong>

                      <span className="sales-book-subtitle">
                        DAILY SALES RECORD
                      </span>
                    </span>

                    <span className="sales-book-info">
                      <strong>{store.name}</strong>
                      <span>
                        {recordedDays}{' '}
                        {recordedDays === 1 ? 'recorded day' : 'recorded days'}
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>

            <div className="bookshelf-plank" />
          </div>
        </div>
      )}
    </div>
  )
}

export default DailySalesLogger
