
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './components/layout/AppLayout'
import Dashboard from './pages/Dashboard'
import Products from './pages/Products'
import SalesGoals from './pages/SalesGoals'
import Notebook from './pages/Notebook'
import Calculator from './pages/Calculator'
import DailySalesLogger from './pages/DailySalesLogger'
import Reports from './pages/Reports'
import Settings from './pages/Settings'


function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/products" element={<Products />} />
          <Route path="/goals" element={<SalesGoals />} />
          <Route path="/notebook" element={<Notebook />} />
          <Route path="/calculator" element={<Calculator />} />
          <Route path="/daily-logger" element={<DailySalesLogger />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
