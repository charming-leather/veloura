
import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Package,
  ReceiptText,
  Target,
  Menu,
  X,
  BookOpen,
  CalendarDays,
  BarChart3,
  Settings,
} from 'lucide-react'

const navigation = [
  { label: 'Home', path: '/', icon: LayoutDashboard },
  { label: 'Products', path: '/products', icon: Package },
  { label: 'Sales', path: '/sales', icon: ReceiptText },
  { label: 'Goals', path: '/goals', icon: Target },
]

const moreNavigation = [
  { label: 'Notebook', path: '/notebook', icon: BookOpen },
  { label: 'Daily Logbook', path: '/daily-logger', icon: CalendarDays },
  { label: 'Reports', path: '/reports', icon: BarChart3 },
  { label: 'Settings', path: '/settings', icon: Settings },
]

function MobileNavigation() {
  const [isMoreOpen, setIsMoreOpen] = useState(false)

  return (
    <>
      {isMoreOpen && (
        <>
          <button
            className="mobile-menu-backdrop"
            aria-label="Close menu"
            onClick={() => setIsMoreOpen(false)}
          />

          <div className="mobile-more-menu">
            <div className="mobile-more-header">
              <span>More options</span>
              <button
                onClick={() => setIsMoreOpen(false)}
                aria-label="Close menu"
              >
                <X size={19} />
              </button>
            </div>

            {moreNavigation.map(({ label, path, icon: Icon }) => (
              <NavLink
                key={path}
                to={path}
                className={({ isActive }) =>
                  `mobile-more-link ${isActive ? 'active' : ''}`
                }
                onClick={() => setIsMoreOpen(false)}
              >
                <Icon size={20} />
                <span>{label}</span>
              </NavLink>
            ))}
          </div>
        </>
      )}

      <nav className="mobile-navigation">
        {navigation.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === '/'}
            className={({ isActive }) =>
              `mobile-nav-link ${isActive ? 'active' : ''}`
            }
          >
            <Icon size={21} strokeWidth={1.8} />
            <span>{label}</span>
          </NavLink>
        ))}

        <button
          type="button"
          className={`mobile-nav-link ${isMoreOpen ? 'active' : ''}`}
          onClick={() => setIsMoreOpen(!isMoreOpen)}
          aria-expanded={isMoreOpen}
        >
          <Menu size={21} strokeWidth={1.8} />
          <span>More</span>
        </button>
      </nav>
    </>
  )
}

export default MobileNavigation
