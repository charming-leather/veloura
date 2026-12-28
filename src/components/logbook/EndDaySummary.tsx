
import { LockKeyhole, Wallet } from 'lucide-react'

interface EndDaySummaryProps {
  onCloseDay: () => void
  onLockAndClose: () => void
}

function EndDaySummary({
  onCloseDay,
  onLockAndClose,
}: EndDaySummaryProps) {
  return (
    <section className="end-day-section">
      <div className="end-day-heading">
        <div>
          <span className="page-eyebrow">FINISH YOUR DAY</span>
          <h2>Close today's logbook</h2>
          <p>Choose how you want to finish today's records.</p>
        </div>
      </div>

      <div className="end-day-actions">
        <button
          type="button"
          className="end-day-close-button"
          onClick={onCloseDay}
        >
          <Wallet size={20} />
          <span>
            <strong>Close Day</strong>
            <small>You can reopen this day later.</small>
          </span>
        </button>

        <button
          type="button"
          className="end-day-lock-button"
          onClick={onLockAndClose}
        >
          <LockKeyhole size={20} />
          <span>
            <strong>Lock &amp; Close</strong>
            <small>Permanently seal this day's records.</small>
          </span>
        </button>
      </div>
    </section>
  )
}

export default EndDaySummary
