import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useAppStore } from './store'
import AppLayout from './components/layout/AppLayout'
import { LoginPage, RegisterPage } from './pages/auth'
import Onboarding from './pages/onboarding'
import Dashboard from './pages/dashboard'
import Inventory from './pages/inventory'
import {
  TransactionsPage, SuppliersPage, AnalyticsPage,
  AlertsPage, AIPage, SettingsPage
} from './pages/all-pages'

// Stub pages for categories/locations/team
function SimplePage({ title }) {
  return (
    <div style={{ padding: '40px 24px', textAlign: 'center' }}>
      <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 8 }}>{title}</div>
      <div style={{ fontSize: 13, color: 'var(--text-tertiary)' }}>This page is ready to be built. Add your custom components here.</div>
    </div>
  )
}

function ProtectedRoute({ children }) {
  const { user } = useAppStore()
  if (!user) return <Navigate to="/login" replace />
  return children
}

function PublicRoute({ children }) {
  const { user, business } = useAppStore()
  if (user) {
    if (!business?.onboarding_complete) return <Navigate to="/onboarding" replace />
    return <Navigate to="/dashboard" replace />
  }
  return children
}

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

export default function App() {
  const { initTheme } = useAppStore()

  useEffect(() => {
    initTheme()
  }, [])

  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        {/* Public */}
        <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />

        {/* Onboarding */}
        <Route path="/onboarding" element={<ProtectedRoute><Onboarding /></ProtectedRoute>} />

        {/* App */}
        <Route path="/" element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="inventory" element={<Inventory />} />
          <Route path="transactions" element={<TransactionsPage />} />
          <Route path="suppliers" element={<SuppliersPage />} />
          <Route path="categories" element={<SimplePage title="Categories" />} />
          <Route path="locations" element={<SimplePage title="Locations & Warehouses" />} />
          <Route path="team" element={<SimplePage title="Team Management" />} />
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="alerts" element={<AlertsPage />} />
          <Route path="ai" element={<AIPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
