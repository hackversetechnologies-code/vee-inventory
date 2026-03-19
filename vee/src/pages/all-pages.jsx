// ═══════════════════════════════════════════
// TRANSACTIONS PAGE
// ═══════════════════════════════════════════
import { useState } from 'react'
import { Plus, Search } from 'lucide-react'
import { useAppStore, DEMO_TRANSACTIONS, DEMO_PRODUCTS } from '@/store'
import { Card, Badge, Button, Modal, Input, Select, Table, StatCard, PageHeader, Avatar } from '@/components/ui'
import { format } from 'date-fns'

const fmt = (n) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n)

export function TransactionsPage() {
  const { transactions: storeTxns, products: storeProds, setTransactions } = useAppStore()
  const transactions = storeTxns.length > 0 ? storeTxns : DEMO_TRANSACTIONS
  const products = storeProds.length > 0 ? storeProds : DEMO_PRODUCTS

  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [addOpen, setAddOpen] = useState(false)
  const [form, setForm] = useState({ customer_name: '', productId: '', qty: 1, cashier: '' })
  const f = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const filtered = transactions.filter(t => {
    const q = search.toLowerCase()
    return (!search || t.customer_name?.toLowerCase().includes(q) || t.reference_number?.toLowerCase().includes(q)) &&
      (typeFilter === 'all' || t.type === typeFilter)
  })

  const totalRevenue = filtered.filter(t => t.type === 'sale').reduce((s, t) => s + t.total_amount, 0)
  const selectedProduct = products.find(p => p.id === form.productId)

  const submitSale = () => {
    if (!form.customer_name || !form.productId) return
    const p = products.find(x => x.id === form.productId); if (!p) return
    setTransactions([{
      id: String(Date.now()), reference_number: `TXN-${String(transactions.length + 1).padStart(4, '0')}`,
      type: 'sale', customer_name: form.customer_name, total_amount: p.selling_price * form.qty,
      status: 'completed', created_at: new Date().toISOString(), profiles: { full_name: form.cashier || 'Staff' }
    }, ...transactions])
    setAddOpen(false); setForm({ customer_name: '', productId: '', qty: 1, cashier: '' })
  }

  const statusMap = { completed: { label: 'Paid', v: 'success' }, pending: { label: 'Pending', v: 'warning' }, refunded: { label: 'Refunded', v: 'danger' }, cancelled: { label: 'Cancelled', v: 'default' } }

  const cols = [
    { key: 'created_at', label: 'Date', render: v => <span style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>{format(new Date(v), 'MMM d, yyyy')}</span> },
    { key: 'customer_name', label: 'Customer', render: v => <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Avatar name={v || 'Unknown'} size={26} /><span style={{ fontWeight: 600 }}>{v}</span></div> },
    { key: 'reference_number', label: 'Reference', render: v => <code style={{ fontSize: 11, background: 'var(--bg)', padding: '2px 7px', borderRadius: 4, color: 'var(--text-secondary)' }}>{v}</code> },
    { key: 'type', label: 'Type', render: v => <Badge label={v} variant={v === 'sale' ? 'blue' : v === 'return' ? 'danger' : 'default'} /> },
    { key: 'total_amount', label: 'Amount', render: v => <span style={{ fontWeight: 700 }}>{fmt(v)}</span> },
    { key: 'profiles', label: 'Processed by', render: v => v?.full_name || '—' },
    { key: 'status', label: 'Status', render: v => { const s = statusMap[v] || statusMap.pending; return <Badge label={s.label} variant={s.v} dot /> } },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <PageHeader title="Transactions" subtitle="Sales, purchases and returns" actions={<Button variant="primary" size="sm" icon={Plus} onClick={() => setAddOpen(true)}>New Sale</Button>} />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 14 }}>
        <StatCard label="Total Revenue" value={fmt(totalRevenue)} change={12} accent="blue" />
        <StatCard label="Total Orders" value={filtered.filter(t => t.type === 'sale').length} accent="success" />
        <StatCard label="Returns" value={filtered.filter(t => t.type === 'return').length} accent="danger" />
        <StatCard label="Avg Order" value={fmt(totalRevenue / (filtered.filter(t => t.type === 'sale').length || 1))} accent="info" />
      </div>

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: '1 1 200px', maxWidth: 320 }}>
          <Search size={13} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)', pointerEvents: 'none' }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search transactions..." style={{ width: '100%', height: 36, padding: '0 12px 0 30px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', fontSize: 13, fontFamily: 'var(--font)', background: 'var(--surface)', color: 'var(--text-primary)', outline: 'none' }}
            onFocus={e => e.target.style.borderColor = 'var(--blue)'} onBlur={e => e.target.style.borderColor = 'var(--border)'} />
        </div>
        <Select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} options={[{ value: 'all', label: 'All Types' }, { value: 'sale', label: 'Sales' }, { value: 'return', label: 'Returns' }, { value: 'purchase', label: 'Purchases' }]} style={{ flex: '0 0 140px' }} />
      </div>

      <Card padding="0"><Table columns={cols} data={filtered} /></Card>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Record New Sale" width={480}
        footer={<><Button variant="secondary" onClick={() => setAddOpen(false)}>Cancel</Button><Button variant="primary" onClick={submitSale}>Record Sale</Button></>}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Input label="Customer Name *" value={form.customer_name} onChange={e => f('customer_name', e.target.value)} placeholder="Customer name" />
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>Product *</label>
            <select value={form.productId} onChange={e => f('productId', e.target.value)} style={{ width: '100%', height: 36, padding: '0 12px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', fontSize: 13, fontFamily: 'var(--font)', color: 'var(--text-primary)', background: 'var(--surface)', outline: 'none' }}>
              <option value="">Select product...</option>
              {products.map(p => <option key={p.id} value={p.id}>{p.name} — Stock: {p.stock_quantity} — {fmt(p.selling_price)}</option>)}
            </select>
          </div>
          {selectedProduct && <div style={{ padding: 10, background: 'var(--bg)', borderRadius: 'var(--radius-md)', fontSize: 12, color: 'var(--text-secondary)' }}>Available: {selectedProduct.stock_quantity} {selectedProduct.unit}</div>}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Input label="Quantity" value={form.qty} onChange={e => f('qty', parseInt(e.target.value) || 1)} type="number" />
            <Input label="Staff / Cashier" value={form.cashier} onChange={e => f('cashier', e.target.value)} placeholder="Staff name" />
          </div>
          {selectedProduct && <div style={{ padding: 12, background: 'var(--blue-light)', borderRadius: 'var(--radius-md)', fontSize: 14, fontWeight: 700, color: 'var(--blue)', border: '1px solid var(--blue-mid)' }}>Total: {fmt(selectedProduct.selling_price * form.qty)}</div>}
        </div>
      </Modal>
    </div>
  )
}

// ═══════════════════════════════════════════
// SUPPLIERS PAGE
// ═══════════════════════════════════════════
import { useAppStore as useAppStore2, DEMO_SUPPLIERS } from '@/store'
import { Star } from 'lucide-react'

export function SuppliersPage() {
  const { suppliers: storeSuppliers, setSuppliers } = useAppStore2()
  const suppliers = storeSuppliers.length > 0 ? storeSuppliers : DEMO_SUPPLIERS
  const [addOpen, setAddOpen] = useState(false)
  const [form, setForm] = useState({ name: '', contact_name: '', email: '', phone: '', country: '', lead_days: 7, rating: 4.0, status: 'active' })
  const f = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const save = () => {
    if (!form.name) return
    setSuppliers([...suppliers, { ...form, id: String(Date.now()) }])
    setAddOpen(false)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <PageHeader title="Suppliers" subtitle={`${suppliers.length} vendors`} actions={<Button variant="primary" size="sm" icon={Plus} onClick={() => setAddOpen(true)}>Add Supplier</Button>} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 14 }}>
        {suppliers.map(s => (
          <Card key={s.id} hover>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <Avatar name={s.name} size={42} />
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>{s.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>{s.country}</div>
                </div>
              </div>
              <Badge label={s.status === 'active' ? 'Active' : 'Inactive'} variant={s.status === 'active' ? 'success' : 'default'} dot />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12, color: 'var(--text-secondary)', marginBottom: 12 }}>
              <span>✉ {s.email}</span>
              <span>📞 {s.phone}</span>
            </div>
            <div style={{ height: 1, background: 'var(--border)', marginBottom: 12 }} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 12 }}>
              {[{ label: 'Lead', val: `${s.lead_days}d` }, { label: 'Rating', val: `⭐ ${s.rating}` }, { label: 'Products', val: s.products || 0 }].map(i => (
                <div key={i.label} style={{ textAlign: 'center', padding: '8px 4px', background: 'var(--bg)', borderRadius: 8, border: '1px solid var(--border)' }}>
                  <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--text-primary)' }}>{i.val}</div>
                  <div style={{ fontSize: 10, color: 'var(--text-tertiary)', marginTop: 2 }}>{i.label}</div>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <Button variant="secondary" size="xs" style={{ flex: 1 }}>Contact</Button>
              <Button variant="primary" size="xs" style={{ flex: 1 }}>Order</Button>
            </div>
          </Card>
        ))}
      </div>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add Supplier" width={480}
        footer={<><Button variant="secondary" onClick={() => setAddOpen(false)}>Cancel</Button><Button variant="primary" onClick={save}>Add Supplier</Button></>}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Input label="Company Name *" value={form.name} onChange={e => f('name', e.target.value)} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Input label="Contact Person" value={form.contact_name} onChange={e => f('contact_name', e.target.value)} />
            <Input label="Country" value={form.country} onChange={e => f('country', e.target.value)} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Input label="Email" value={form.email} onChange={e => f('email', e.target.value)} type="email" />
            <Input label="Phone" value={form.phone} onChange={e => f('phone', e.target.value)} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Input label="Lead Days" value={form.lead_days} onChange={e => f('lead_days', parseInt(e.target.value) || 7)} type="number" />
            <Input label="Rating (1-5)" value={form.rating} onChange={e => f('rating', parseFloat(e.target.value) || 4)} type="number" />
          </div>
        </div>
      </Modal>
    </div>
  )
}

// ═══════════════════════════════════════════
// ANALYTICS PAGE
// ═══════════════════════════════════════════
import { BarChart, Bar, AreaChart, Area, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { useAppStore as useAS3, DEMO_PRODUCTS as DP3, DEMO_TRANSACTIONS as DT3, SALES_DATA as SD3 } from '@/store'

export function AnalyticsPage() {
  const { products: sp, transactions: st } = useAS3()
  const products = sp.length > 0 ? sp : DP3
  const transactions = st.length > 0 ? st : DT3

  const totalValue = products.reduce((s, p) => s + p.stock_quantity * p.selling_price, 0)
  const gross = products.reduce((s, p) => s + p.stock_quantity * (p.selling_price - p.cost_price), 0)

  const catData = [...new Set(products.map(p => p.categories?.name || 'Other'))].map(cat => ({
    name: cat,
    value: products.filter(p => (p.categories?.name || 'Other') === cat).reduce((s, p) => s + p.stock_quantity * p.selling_price, 0)
  }))

  const COLORS = ['#2563EB', '#16A34A', '#D97706', '#DC2626', '#7C3AED', '#0EA5E9']

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <PageHeader title="Analytics & Reports" subtitle="Business intelligence and trends" />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 14 }}>
        <StatCard label="Inventory Value" value={fmt(totalValue)} change={8} accent="blue" />
        <StatCard label="Gross Profit" value={fmt(gross)} change={15} accent="success" />
        <StatCard label="Total Products" value={products.length} accent="info" />
        <StatCard label="Avg Margin" value={`${Math.round(gross / totalValue * 100) || 0}%`} change={3} accent="warning" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16 }}>
        <Card>
          <div style={{ marginBottom: 14 }}><div style={{ fontWeight: 800, fontSize: 14, color: 'var(--text-primary)' }}>Revenue & Orders</div><div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>12-month comparison</div></div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={SD3}><CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} /><XAxis dataKey="month" tick={{ fontSize: 10, fill: 'var(--text-tertiary)' }} axisLine={false} tickLine={false} /><YAxis tick={{ fontSize: 10, fill: 'var(--text-tertiary)' }} axisLine={false} tickLine={false} tickFormatter={v => `$${v / 1000}k`} /><Tooltip formatter={v => fmt(v)} /><Bar dataKey="sales" fill="var(--blue)" radius={[4, 4, 0, 0]} /></BarChart>
          </ResponsiveContainer>
        </Card>
        <Card>
          <div style={{ marginBottom: 14 }}><div style={{ fontWeight: 800, fontSize: 14 }}>By Category</div><div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>Inventory value split</div></div>
          <ResponsiveContainer width="100%" height={160}><PieChart><Pie data={catData} cx="50%" cy="50%" innerRadius={40} outerRadius={65} paddingAngle={3} dataKey="value">{catData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} strokeWidth={0} />)}</Pie><Tooltip formatter={v => fmt(v)} /></PieChart></ResponsiveContainer>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5, marginTop: 8 }}>{catData.map((d, i) => <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 11 }}><div style={{ width: 8, height: 8, borderRadius: 2, background: COLORS[i % COLORS.length], flexShrink: 0 }} /><span style={{ flex: 1, color: 'var(--text-secondary)' }}>{d.name}</span><span style={{ fontWeight: 700 }}>{fmt(d.value)}</span></div>)}</div>
        </Card>
      </div>

      <Card>
        <div style={{ marginBottom: 14 }}><div style={{ fontWeight: 800, fontSize: 14 }}>Order Trend</div><div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>Monthly orders this year</div></div>
        <ResponsiveContainer width="100%" height={180}><LineChart data={SD3}><CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} /><XAxis dataKey="month" tick={{ fontSize: 10, fill: 'var(--text-tertiary)' }} axisLine={false} tickLine={false} /><YAxis tick={{ fontSize: 10, fill: 'var(--text-tertiary)' }} axisLine={false} tickLine={false} /><Tooltip /><Line type="monotone" dataKey="orders" stroke="var(--blue)" strokeWidth={2.5} dot={false} /></LineChart></ResponsiveContainer>
      </Card>
    </div>
  )
}

// ═══════════════════════════════════════════
// ALERTS PAGE
// ═══════════════════════════════════════════
import { useAppStore as useAS4, DEMO_PRODUCTS as DP4 } from '@/store'
import { AlertTriangle, CheckCircle } from 'lucide-react'

export function AlertsPage() {
  const { products: sp4, setProducts } = useAS4()
  const products = sp4.length > 0 ? sp4 : DP4
  const critical = products.filter(p => p.stock_quantity === 0 || p.stock_quantity <= p.min_stock_level)
  const low = products.filter(p => p.stock_quantity > p.min_stock_level && p.stock_quantity <= p.min_stock_level * 1.5)

  const reorder = (p) => {
    if (sp4.length > 0) setProducts(sp4.map(x => x.id === p.id ? { ...x, stock_quantity: x.stock_quantity + x.reorder_quantity } : x))
    else alert(`Reorder placed for ${p.name} — ${p.reorder_quantity} units`)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <PageHeader title="Alerts" subtitle="Stock and inventory notifications" />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 14 }}>
        <StatCard label="Total Alerts" value={critical.length + low.length} accent="danger" />
        <StatCard label="Out of Stock" value={products.filter(p => p.stock_quantity === 0).length} accent="danger" />
        <StatCard label="Critical" value={critical.filter(p => p.stock_quantity > 0).length} accent="warning" />
        <StatCard label="Low Stock" value={low.length} accent="warning" />
      </div>

      {critical.length === 0 && low.length === 0 ? (
        <Card style={{ padding: 48, textAlign: 'center' }}>
          <CheckCircle size={40} style={{ color: 'var(--success)', margin: '0 auto 12px' }} />
          <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 6 }}>All Clear</div>
          <div style={{ fontSize: 13, color: 'var(--text-tertiary)' }}>All products are well stocked. No alerts at this time.</div>
        </Card>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {[...critical, ...low].map(p => {
            const oos = p.stock_quantity === 0
            const isCrit = p.stock_quantity <= p.min_stock_level
            const variant = oos || isCrit ? 'danger' : 'warning'
            const label = oos ? 'Out of Stock' : isCrit ? 'Critical' : 'Low Stock'
            const pct = Math.min(100, Math.round((p.stock_quantity / (p.min_stock_level * 3 || 1)) * 100))

            return (
              <Card key={p.id} style={{ borderLeft: `3px solid var(--${variant === 'danger' ? 'danger' : 'warning'})` }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
                  <AlertTriangle size={18} style={{ color: `var(--${variant === 'danger' ? 'danger' : 'warning'})`, flexShrink: 0 }} />
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>{p.name}</span>
                      <Badge label={label} variant={variant} dot />
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>
                      Stock: <strong style={{ color: `var(--${variant === 'danger' ? 'danger' : 'warning'})` }}>{p.stock_quantity}</strong> / Min: {p.min_stock_level} · {p.suppliers?.name}
                    </div>
                    <div style={{ marginTop: 8, height: 4, background: 'var(--border)', borderRadius: 2, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${pct}%`, background: `var(--${variant === 'danger' ? 'danger' : 'warning'})` }} />
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                    <div style={{ textAlign: 'center', padding: '8px 14px', background: 'var(--bg)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
                      <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--text-primary)' }}>{p.reorder_quantity || 0}</div>
                      <div style={{ fontSize: 10, color: 'var(--text-tertiary)' }}>Suggested</div>
                    </div>
                    <Button variant="primary" size="sm" onClick={() => reorder(p)}>Reorder Now</Button>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ═══════════════════════════════════════════
// AI ASSISTANT PAGE
// ═══════════════════════════════════════════
import { useRef } from 'react'
import { Send, Sparkles } from 'lucide-react'
import { askGemini, buildInventoryContext } from '@/lib/ai'
import { useAppStore as useAS5, DEMO_PRODUCTS as DP5, DEMO_TRANSACTIONS as DT5, DEMO_BUSINESS as DB5 } from '@/store'

export function AIPage() {
  const { products: sp5, transactions: st5, business: biz5 } = useAS5()
  const products = sp5.length > 0 ? sp5 : DP5
  const transactions = st5.length > 0 ? st5 : DT5
  const business = biz5 || DB5

  const [messages, setMessages] = useState([{
    role: 'assistant',
    content: `Hello! I'm the VEE AI assistant, powered by Gemini.\n\nI have access to your live inventory data and can help you with:\n\n• Stock level analysis and reorder recommendations\n• Revenue and profit insights\n• Supplier optimization\n• Demand forecasting\n• Business process recommendations\n\nWhat would you like to explore?`
  }])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const endRef = useRef(null)

  const QUICK = [
    'Which products need urgent reordering?',
    'What is my most profitable product?',
    'Analyze my current stock health',
    'How can I reduce carrying costs?',
    'Forecast next month needs',
    'Identify dead stock items',
  ]

  const sendMessage = async (text) => {
    const msg = text || input.trim(); if (!msg) return
    setInput('')
    const newMsgs = [...messages, { role: 'user', content: msg }]
    setMessages(newMsgs); setLoading(true)
    const context = buildInventoryContext(products, transactions, business)
    const reply = await askGemini(msg, context)
    setMessages(prev => [...prev, { role: 'assistant', content: reply }])
    setLoading(false)
    setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, height: 'calc(100vh - 130px)' }}>
      <PageHeader title="AI Assistant" subtitle="Powered by Google Gemini — analyzing your live data" />

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {QUICK.map(p => (
          <button key={p} onClick={() => sendMessage(p)}
            style={{ padding: '6px 14px', borderRadius: 'var(--radius-full)', border: '1px solid var(--border)', background: 'var(--surface)', fontSize: 12, color: 'var(--text-secondary)', cursor: 'pointer', fontFamily: 'var(--font)', fontWeight: 500, transition: 'all var(--transition)' }}
            onMouseEnter={e => { e.target.style.background = 'var(--blue-light)'; e.target.style.borderColor = 'var(--blue)'; e.target.style.color = 'var(--blue)' }}
            onMouseLeave={e => { e.target.style.background = 'var(--surface)'; e.target.style.borderColor = 'var(--border)'; e.target.style.color = 'var(--text-secondary)' }}>
            {p}
          </button>
        ))}
      </div>

      <Card style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', padding: 0 }}>
        <div style={{ flex: 1, overflowY: 'auto', padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
          {messages.map((m, i) => (
            <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', flexDirection: m.role === 'user' ? 'row-reverse' : 'row' }}>
              {m.role === 'assistant' ? (
                <div style={{ width: 30, height: 30, borderRadius: 'var(--radius-md)', background: 'var(--blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Sparkles size={14} color="white" />
                </div>
              ) : <Avatar name="User" size={30} />}
              <div style={{
                maxWidth: '72%', padding: '11px 14px',
                borderRadius: m.role === 'user' ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
                background: m.role === 'user' ? 'var(--blue)' : 'var(--bg)',
                color: m.role === 'user' ? '#fff' : 'var(--text-primary)',
                border: m.role === 'assistant' ? '1px solid var(--border)' : 'none',
                fontSize: 13, lineHeight: 1.6, fontFamily: 'var(--font)',
                whiteSpace: 'pre-wrap',
              }}>{m.content}</div>
            </div>
          ))}
          {loading && (
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <div style={{ width: 30, height: 30, borderRadius: 'var(--radius-md)', background: 'var(--blue)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Sparkles size={14} color="white" />
              </div>
              <div style={{ padding: '12px 16px', background: 'var(--bg)', borderRadius: '12px 12px 12px 2px', border: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', gap: 4 }}>
                  {[0, 1, 2].map(i => <div key={i} style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--text-tertiary)', animation: `bounce-dot 1s ${i * 0.2}s infinite` }} />)}
                </div>
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>
        <div style={{ padding: 14, borderTop: '1px solid var(--border)', display: 'flex', gap: 10 }}>
          <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
            placeholder="Ask about your inventory, trends, recommendations..."
            style={{ flex: 1, height: 38, padding: '0 14px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', fontSize: 13, fontFamily: 'var(--font)', color: 'var(--text-primary)', background: 'var(--surface)', outline: 'none' }}
            onFocus={e => e.target.style.borderColor = 'var(--blue)'} onBlur={e => e.target.style.borderColor = 'var(--border)'} />
          <Button variant="primary" size="sm" onClick={() => sendMessage()} disabled={loading || !input.trim()} icon={Send}>Send</Button>
        </div>
      </Card>
    </div>
  )
}

// ═══════════════════════════════════════════
// SETTINGS PAGE
// ═══════════════════════════════════════════
import { useAppStore as useAS6 } from '@/store'

export function SettingsPage() {
  const { business, setBusiness, profile, theme, toggleTheme } = useAS6()
  const biz = business || {}
  const [tab, setTab] = useState('business')
  const [form, setForm] = useState({ name: biz.name || '', type: biz.type || 'retail', currency: biz.currency || 'USD', timezone: biz.timezone || 'UTC' })
  const [saved, setSaved] = useState(false)
  const TABS = ['business', 'appearance', 'notifications', 'integrations', 'team']

  const save = () => { setBusiness({ ...biz, ...form }); setSaved(true); setTimeout(() => setSaved(false), 2000) }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader title="Settings" subtitle="Manage your workspace and preferences" />

      <div style={{ display: 'flex', gap: 2, background: 'var(--bg)', padding: 4, borderRadius: 'var(--radius-md)', width: 'fit-content', flexWrap: 'wrap', border: '1px solid var(--border)' }}>
        {TABS.map(t => <button key={t} onClick={() => setTab(t)} style={{ padding: '6px 14px', borderRadius: 8, border: 'none', background: tab === t ? 'var(--surface)' : 'transparent', color: tab === t ? 'var(--text-primary)' : 'var(--text-tertiary)', fontWeight: 600, fontSize: 12, cursor: 'pointer', textTransform: 'capitalize', fontFamily: 'var(--font)', boxShadow: tab === t ? 'var(--shadow-xs)' : 'none', transition: 'all var(--transition)' }}>{t}</button>)}
      </div>

      {tab === 'business' && (
        <Card style={{ maxWidth: 540 }}>
          <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 16 }}>Business Information</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <Input label="Business Name" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
            <Select label="Business Type" value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))} options={[{ value: 'retail', label: 'Retail' }, { value: 'pharmacy', label: 'Pharmacy' }, { value: 'warehouse', label: 'Warehouse' }, { value: 'restaurant', label: 'Restaurant' }, { value: 'other', label: 'Other' }]} />
            <Select label="Currency" value={form.currency} onChange={e => setForm(p => ({ ...p, currency: e.target.value }))} options={[{ value: 'USD', label: 'USD' }, { value: 'EUR', label: 'EUR' }, { value: 'GBP', label: 'GBP' }, { value: 'NGN', label: 'NGN' }, { value: 'GHS', label: 'GHS' }]} />
            <Input label="Timezone" value={form.timezone} onChange={e => setForm(p => ({ ...p, timezone: e.target.value }))} />
            <Button variant="primary" size="sm" onClick={save} style={{ alignSelf: 'flex-end' }}>{saved ? '✓ Saved' : 'Save Changes'}</Button>
          </div>
        </Card>
      )}

      {tab === 'appearance' && (
        <Card style={{ maxWidth: 540 }}>
          <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 16 }}>Appearance</div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 0', borderBottom: '1px solid var(--border)' }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600 }}>Dark Mode</div>
              <div style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>Switch between light and dark theme</div>
            </div>
            <Toggle checked={theme === 'dark'} onChange={toggleTheme} />
          </div>
          <div style={{ padding: '14px 0', color: 'var(--text-tertiary)', fontSize: 13 }}>More appearance options in v2.0 — custom brand colors, logo upload, custom domains.</div>
        </Card>
      )}

      {tab === 'notifications' && (
        <Card style={{ maxWidth: 540 }}>
          <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 16 }}>Notifications</div>
          {[
            { label: 'Low Stock Alerts', desc: 'When stock falls below minimum level', on: true },
            { label: 'Out of Stock', desc: 'Immediate alert when stock hits zero', on: true },
            { label: 'New Sale', desc: 'Notify on each new transaction', on: false },
            { label: 'Weekly Report', desc: 'Auto-generated weekly summary', on: true },
            { label: 'Reorder Reminder', desc: 'Remind to reorder after alert', on: true },
          ].map((n, i, arr) => (
            <div key={n.label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 0', borderBottom: i < arr.length - 1 ? '1px solid var(--border)' : 'none' }}>
              <div><div style={{ fontSize: 13, fontWeight: 600 }}>{n.label}</div><div style={{ fontSize: 12, color: 'var(--text-tertiary)', marginTop: 2 }}>{n.desc}</div></div>
              <Toggle checked={n.on} onChange={() => {}} />
            </div>
          ))}
        </Card>
      )}

      {tab === 'integrations' && (
        <Card style={{ maxWidth: 540 }}>
          <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 16 }}>Integrations</div>
          {[
            { name: 'Supabase', desc: 'Database, Auth & Realtime', status: 'Connected' },
            { name: 'Google Gemini', desc: 'AI-powered insights (free tier)', status: 'Configure' },
            { name: 'SendGrid', desc: 'Email alerts and reports', status: 'Configure' },
            { name: 'Twilio', desc: 'SMS stock alerts', status: 'Configure' },
            { name: 'Stripe', desc: 'Payment processing', status: 'Configure' },
            { name: 'Zapier', desc: 'Workflow automation', status: 'Configure' },
          ].map((intg, i, arr) => (
            <div key={intg.name} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 0', borderBottom: i < arr.length - 1 ? '1px solid var(--border)' : 'none' }}>
              <div style={{ width: 36, height: 36, borderRadius: 'var(--radius-md)', background: 'var(--bg)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontWeight: 800, fontSize: 12, color: 'var(--text-secondary)' }}>{intg.name.slice(0, 2).toUpperCase()}</div>
              <div style={{ flex: 1 }}><div style={{ fontSize: 13, fontWeight: 700 }}>{intg.name}</div><div style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>{intg.desc}</div></div>
              <Badge label={intg.status} variant={intg.status === 'Connected' ? 'success' : 'default'} dot={intg.status === 'Connected'} />
            </div>
          ))}
        </Card>
      )}

      {tab === 'team' && (
        <Card style={{ maxWidth: 540 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
            <div style={{ fontSize: 14, fontWeight: 700 }}>Team Members</div>
            <Button variant="primary" size="sm" icon={Plus}>Invite</Button>
          </div>
          {[
            { name: 'Admin User', email: 'admin@vee.app', role: 'Owner', active: true },
            { name: 'Cody Fisher', email: 'cody@vee.app', role: 'Manager', active: true },
            { name: 'Albert Flores', email: 'albert@vee.app', role: 'Staff', active: true },
            { name: 'Devon Lane', email: 'devon@vee.app', role: 'Staff', active: false },
          ].map((m, i, arr) => (
            <div key={m.name} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: i < arr.length - 1 ? '1px solid var(--border)' : 'none' }}>
              <Avatar name={m.name} size={36} />
              <div style={{ flex: 1 }}><div style={{ fontSize: 13, fontWeight: 700 }}>{m.name}</div><div style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>{m.email}</div></div>
              <div style={{ display: 'flex', gap: 6 }}>
                <Badge label={m.role} variant="blue" />
                <Badge label={m.active ? 'Active' : 'Inactive'} variant={m.active ? 'success' : 'default'} dot />
              </div>
            </div>
          ))}
        </Card>
      )}
    </div>
  )
}
