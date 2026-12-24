
import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Package,
  ReceiptText,
  Target,
  Menu,
} from 'lucide-react'

const navigation = [
  { label: 'Home', path: '/', icon: LayoutDashboard },
  { label: 'Products', path: '/products', icon: Package },
  { label: 'Sales', path: '/sales', icon: ReceiptText },
  { label: 'Goals', path: '/goals', icon: Target },
  { label: 'More', path: '/notebook', icon: Menu },
]

function MobileNavigation() {
  return (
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
    </nav>
  )
}

export default MobileNavigation
