
import type { ReactNode } from 'react'

interface StatCardProps {
  title: string
  value: string
  description: string
  icon: ReactNode
  accent?: string
}

function StatCard({
  title,
  value,
  description,
  icon,
  accent = '#ed78b5',
}: StatCardProps) {
  return (
    <article className="stat-card">
      <div className="stat-card-top">
        <span className="stat-label">{title}</span>
        <div
          className="stat-icon"
          style={{
            color: accent,
            backgroundColor: `${accent}18`,
          }}
        >
          {icon}
        </div>
      </div>

      <p className="stat-value">{value}</p>
      <p className="stat-description">{description}</p>
    </article>
  )
}

export default StatCard
