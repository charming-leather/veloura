
import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Package,
  Target,
  NotebookPen,
  Calculator,
  CalendarDays,
  ChartNoAxesCombined,
  Settings,
  Sparkles,
} from 'lucide-react'

const navigation = [
  { label: 'Dashboard', path: '/', icon: LayoutDashboard },
  { label: 'Products', path: '/products', icon: Package },
  { label: 'Sales Goals', path: '/goals', icon: Target },
  { label: 'Notebook', path: '/notebook', icon: NotebookPen },
  { label: 'Calculator', path: '/calculator', icon: Calculator },
  { label: 'Daily Sales Logger', path: '/daily-logger', icon: CalendarDays },
  { label: 'Reports', path: '/reports', icon: ChartNoAxesCombined },
  { label: 'Settings', path: '/settings', icon: Settings },
]

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">
          <Sparkles size={21} />
        </div>

        <div>
          <h1>Veloura</h1>
          <span>SALES MANAGEMENT</span>
        </div>
      </div>

      <div className="sidebar-section-label">WORKSPACE</div>

      <nav className="sidebar-navigation">
        {navigation.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === '/'}
            className={({ isActive }) =>
              `nav-link ${isActive ? 'active' : ''}`
            }
          >
            <Icon size={19} strokeWidth={1.8} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="footer-avatar">V</div>
        <div>
          <strong>My Workspace</strong>
          <span>Business account</span>
        </div>
      </div>
    </aside>
  )
}

export default Sidebar
