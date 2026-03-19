import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'placeholder-key'

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
})

// ── Auth helpers ──
export const auth = {
  signUp: (email, password, meta) =>
    supabase.auth.signUp({ email, password, options: { data: meta } }),
  signIn: (email, password) =>
    supabase.auth.signInWithPassword({ email, password }),
  signOut: () => supabase.auth.signOut(),
  getSession: () => supabase.auth.getSession(),
  onAuthChange: (cb) => supabase.auth.onAuthStateChange(cb),
  resetPassword: (email) =>
    supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    }),
}

// ── DB helpers ──
export const db = {
  // Profiles
  getProfile: (userId) =>
    supabase.from('profiles').select('*, businesses(*)').eq('id', userId).single(),
  updateProfile: (userId, data) =>
    supabase.from('profiles').update(data).eq('id', userId),

  // Businesses
  createBusiness: (data) =>
    supabase.from('businesses').insert(data).select().single(),
  updateBusiness: (id, data) =>
    supabase.from('businesses').update(data).eq('id', id),
  linkUserToBusiness: (userId, businessId, role = 'owner') =>
    supabase.from('profiles').update({ business_id: businessId, role }).eq('id', userId),

  // Products
  getProducts: (businessId, filters = {}) => {
    let q = supabase.from('products').select('*, categories(name, color), suppliers(name)').eq('business_id', businessId).eq('is_active', true)
    if (filters.category) q = q.eq('category_id', filters.category)
    if (filters.search) q = q.ilike('name', `%${filters.search}%`)
    if (filters.lowStock) q = q.lte('stock_quantity', supabase.raw('min_stock_level'))
    return q.order('created_at', { ascending: false })
  },
  createProduct: (data) => supabase.from('products').insert(data).select().single(),
  updateProduct: (id, data) => supabase.from('products').update(data).eq('id', id).select().single(),
  deleteProduct: (id) => supabase.from('products').update({ is_active: false }).eq('id', id),

  // Categories
  getCategories: (businessId) =>
    supabase.from('categories').select('*').eq('business_id', businessId).order('name'),
  createCategory: (data) => supabase.from('categories').insert(data).select().single(),

  // Suppliers
  getSuppliers: (businessId) =>
    supabase.from('suppliers').select('*').eq('business_id', businessId).order('name'),
  createSupplier: (data) => supabase.from('suppliers').insert(data).select().single(),
  updateSupplier: (id, data) => supabase.from('suppliers').update(data).eq('id', id),

  // Transactions
  getTransactions: (businessId, filters = {}) => {
    let q = supabase.from('transactions').select('*, transaction_items(*, products(name, sku)), profiles(full_name)').eq('business_id', businessId)
    if (filters.type) q = q.eq('type', filters.type)
    if (filters.status) q = q.eq('status', filters.status)
    return q.order('created_at', { ascending: false }).limit(filters.limit || 50)
  },
  createTransaction: (data) => supabase.from('transactions').insert(data).select().single(),

  // Analytics
  getStockMovements: (businessId, productId) => {
    let q = supabase.from('stock_movements').select('*').eq('business_id', businessId)
    if (productId) q = q.eq('product_id', productId)
    return q.order('created_at', { ascending: false }).limit(100)
  },

  // AI Conversations
  saveAIMessage: (data) => supabase.from('ai_conversations').insert(data),
  getAIHistory: (businessId, userId) =>
    supabase.from('ai_conversations').select('*').eq('business_id', businessId).eq('user_id', userId).order('created_at').limit(50),

  // Alert configs
  getAlertConfigs: (businessId) =>
    supabase.from('alert_configs').select('*').eq('business_id', businessId),
  updateAlertConfig: (id, data) =>
    supabase.from('alert_configs').update(data).eq('id', id),
}
