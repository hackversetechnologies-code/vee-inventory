import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// ── App Store ──
export const useAppStore = create(
  persist(
    (set, get) => ({
      // Auth
      user: null,
      profile: null,
      business: null,
      setUser: (user) => set({ user }),
      setProfile: (profile) => set({ profile }),
      setBusiness: (business) => set({ business }),
      clearAuth: () => set({ user: null, profile: null, business: null }),

      // Theme
      theme: 'light',
      toggleTheme: () => {
        const next = get().theme === 'light' ? 'dark' : 'light'
        set({ theme: next })
        document.documentElement.setAttribute('data-theme', next)
      },
      initTheme: () => {
        const theme = get().theme
        document.documentElement.setAttribute('data-theme', theme)
      },

      // Sidebar
      sidebarCollapsed: false,
      setSidebarCollapsed: (v) => set({ sidebarCollapsed: v }),

      // Onboarding
      onboardingStep: 0,
      setOnboardingStep: (step) => set({ onboardingStep: step }),

      // Data (local cache — Supabase is source of truth)
      products: [],
      transactions: [],
      suppliers: [],
      categories: [],
      alertConfigs: [],
      setProducts: (products) => set({ products }),
      setTransactions: (transactions) => set({ transactions }),
      setSuppliers: (suppliers) => set({ suppliers }),
      setCategories: (categories) => set({ categories }),
      setAlertConfigs: (alertConfigs) => set({ alertConfigs }),

      // Derived
      getLowStockCount: () => {
        return get().products.filter(p => p.stock_quantity <= p.min_stock_level && p.stock_quantity > 0).length
      },
      getOutOfStockCount: () => {
        return get().products.filter(p => p.stock_quantity === 0).length
      },
      getTotalInventoryValue: () => {
        return get().products.reduce((s, p) => s + p.stock_quantity * p.selling_price, 0)
      },
    }),
    {
      name: 'vee-store',
      partialize: (state) => ({
        theme: state.theme,
        sidebarCollapsed: state.sidebarCollapsed,
        user: state.user,
        profile: state.profile,
        business: state.business,
      }),
    }
  )
)

// ── Mock data for demo (when Supabase is not configured) ──
export const DEMO_PRODUCTS = [
  { id: '1', name: 'Dell XPS 15 Laptop', sku: 'TECH-001', stock_quantity: 12, min_stock_level: 10, reorder_quantity: 25, selling_price: 1299, cost_price: 980, categories: { name: 'Electronics', color: '#2563EB' }, suppliers: { name: 'Dell Inc.' }, location: 'Aisle A-1', unit: 'pcs', is_active: true, created_at: '2025-07-01T10:00:00Z' },
  { id: '2', name: 'Logitech MX Master 3', sku: 'TECH-002', stock_quantity: 8, min_stock_level: 15, reorder_quantity: 30, selling_price: 99, cost_price: 65, categories: { name: 'Electronics', color: '#2563EB' }, suppliers: { name: 'Logitech' }, location: 'Aisle A-2', unit: 'pcs', is_active: true, created_at: '2025-07-01T10:00:00Z' },
  { id: '3', name: 'Ergonomic Office Chair', sku: 'FURN-001', stock_quantity: 0, min_stock_level: 5, reorder_quantity: 10, selling_price: 450, cost_price: 280, categories: { name: 'Furniture', color: '#D97706' }, suppliers: { name: 'ErgoPlus' }, location: 'Warehouse B', unit: 'pcs', is_active: true, created_at: '2025-06-30T10:00:00Z' },
  { id: '4', name: 'A4 Copy Paper (500 sheets)', sku: 'STAT-001', stock_quantity: 340, min_stock_level: 50, reorder_quantity: 200, selling_price: 8, cost_price: 4, categories: { name: 'Stationery', color: '#16A34A' }, suppliers: { name: 'PaperCo' }, location: 'Aisle C-3', unit: 'reams', is_active: true, created_at: '2025-07-01T10:00:00Z' },
  { id: '5', name: 'HP LaserJet Toner', sku: 'TECH-003', stock_quantity: 6, min_stock_level: 20, reorder_quantity: 40, selling_price: 65, cost_price: 38, categories: { name: 'Electronics', color: '#2563EB' }, suppliers: { name: 'HP Direct' }, location: 'Aisle A-3', unit: 'pcs', is_active: true, created_at: '2025-07-01T10:00:00Z' },
  { id: '6', name: 'Standing Desk 140cm', sku: 'FURN-002', stock_quantity: 7, min_stock_level: 3, reorder_quantity: 8, selling_price: 699, cost_price: 420, categories: { name: 'Furniture', color: '#D97706' }, suppliers: { name: 'DeskPro' }, location: 'Showroom 1', unit: 'pcs', is_active: true, created_at: '2025-06-29T10:00:00Z' },
  { id: '7', name: 'USB-C Hub 7-Port', sku: 'TECH-004', stock_quantity: 55, min_stock_level: 25, reorder_quantity: 50, selling_price: 49, cost_price: 28, categories: { name: 'Electronics', color: '#2563EB' }, suppliers: { name: 'Anker' }, location: 'Aisle A-4', unit: 'pcs', is_active: true, created_at: '2025-07-01T10:00:00Z' },
  { id: '8', name: 'Wireless Keyboard', sku: 'TECH-005', stock_quantity: 3, min_stock_level: 10, reorder_quantity: 25, selling_price: 79, cost_price: 45, categories: { name: 'Electronics', color: '#2563EB' }, suppliers: { name: 'Logitech' }, location: 'Aisle A-2', unit: 'pcs', is_active: true, created_at: '2025-07-01T10:00:00Z' },
]

export const DEMO_TRANSACTIONS = [
  { id: '1', reference_number: 'TXN-0001', type: 'sale', customer_name: 'Robert Fox', total_amount: 2598, status: 'completed', created_at: '2025-07-01T11:23:00Z', profiles: { full_name: 'Cody Fisher' } },
  { id: '2', reference_number: 'TXN-0002', type: 'sale', customer_name: 'Madhu Mia', total_amount: 450, status: 'pending', created_at: '2025-07-01T10:15:00Z', profiles: { full_name: 'Albert Flores' } },
  { id: '3', reference_number: 'TXN-0003', type: 'sale', customer_name: 'Floyd Miles', total_amount: 147, status: 'completed', created_at: '2025-07-01T09:45:00Z', profiles: { full_name: 'Devon Lane' } },
  { id: '4', reference_number: 'TXN-0004', type: 'sale', customer_name: 'Sarah Chen', total_amount: 699, status: 'completed', created_at: '2025-06-30T14:30:00Z', profiles: { full_name: 'Cody Fisher' } },
  { id: '5', reference_number: 'TXN-0005', type: 'return', customer_name: 'James Wilson', total_amount: 198, status: 'refunded', created_at: '2025-06-30T11:00:00Z', profiles: { full_name: 'Albert Flores' } },
  { id: '6', reference_number: 'TXN-0006', type: 'sale', customer_name: 'Emma Davis', total_amount: 80, status: 'completed', created_at: '2025-06-29T16:20:00Z', profiles: { full_name: 'Devon Lane' } },
]

export const DEMO_SUPPLIERS = [
  { id: '1', name: 'Dell Inc.', contact_name: 'Sales Team', email: 'procurement@dell.com', phone: '+1-800-999-3355', country: 'USA', lead_days: 5, rating: 4.8, status: 'active' },
  { id: '2', name: 'Logitech', contact_name: 'B2B Team', email: 'b2b@logitech.com', phone: '+41-21-863-5100', country: 'Switzerland', lead_days: 7, rating: 4.5, status: 'active' },
  { id: '3', name: 'ErgoPlus', contact_name: 'James Hart', email: 'sales@ergoplus.com', phone: '+44-20-7946-0000', country: 'UK', lead_days: 14, rating: 3.9, status: 'inactive' },
  { id: '4', name: 'PaperCo', contact_name: 'Emeka Obi', email: 'orders@paperco.com', phone: '+234-1-555-0100', country: 'Nigeria', lead_days: 3, rating: 4.2, status: 'active' },
]

export const DEMO_BUSINESS = {
  id: 'demo',
  name: 'Demo Business',
  type: 'retail',
  currency: 'USD',
  timezone: 'UTC+1',
  primary_color: '#2563EB',
  onboarding_complete: true,
}

export const SALES_DATA = [
  { month: 'Jan', sales: 38000, orders: 95, expenses: 22000 },
  { month: 'Feb', sales: 42000, orders: 108, expenses: 24000 },
  { month: 'Mar', sales: 35000, orders: 89, expenses: 20000 },
  { month: 'Apr', sales: 51000, orders: 130, expenses: 28000 },
  { month: 'May', sales: 47000, orders: 118, expenses: 26000 },
  { month: 'Jun', sales: 65000, orders: 164, expenses: 35000 },
  { month: 'Jul', sales: 58000, orders: 145, expenses: 31000 },
  { month: 'Aug', sales: 52000, orders: 130, expenses: 29000 },
  { month: 'Sep', sales: 44000, orders: 110, expenses: 24000 },
  { month: 'Oct', sales: 49000, orders: 123, expenses: 27000 },
  { month: 'Nov', sales: 61000, orders: 152, expenses: 33000 },
  { month: 'Dec', sales: 72000, orders: 180, expenses: 40000 },
]
