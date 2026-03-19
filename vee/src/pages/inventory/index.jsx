import { useState } from 'react'
import { Search, Plus, Filter, Grid, List, MoreHorizontal, TrendingDown } from 'lucide-react'
import { useAppStore, DEMO_PRODUCTS } from '@/store'
import { Card, Badge, Button, Modal, Input, Select, Table, EmptyState, PageHeader } from '@/components/ui'

const fmt = (n) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n)

function getStatus(stock, min) {
  if (stock === 0) return { label: 'Out of Stock', variant: 'danger' }
  if (stock <= min) return { label: 'Critical', variant: 'danger' }
  if (stock <= min * 1.5) return { label: 'Low Stock', variant: 'warning' }
  return { label: 'In Stock', variant: 'success' }
}

const EMPTY_FORM = {
  name: '', sku: '', description: '', unit: 'pcs',
  selling_price: '', cost_price: '', stock_quantity: '',
  min_stock_level: '', reorder_quantity: '', location: '',
  supplier_id: '', category_id: '',
}

export default function Inventory() {
  const { products: storeProducts, setProducts: setStore, categories, suppliers } = useAppStore()
  const products = storeProducts.length > 0 ? storeProducts : DEMO_PRODUCTS

  const [search, setSearch] = useState('')
  const [catFilter, setCatFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [viewMode, setViewMode] = useState('table')
  const [addOpen, setAddOpen] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [restockId, setRestockId] = useState(null)
  const [restockQty, setRestockQty] = useState('')

  const f = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const filtered = products.filter(p => {
    const q = search.toLowerCase()
    const matchSearch = !search || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)
    const matchCat = catFilter === 'all' || p.categories?.name === catFilter
    const s = getStatus(p.stock_quantity, p.min_stock_level)
    const matchStatus = statusFilter === 'all' || s.label.toLowerCase().includes(statusFilter)
    return matchSearch && matchCat && matchStatus
  })

  const openAdd = () => { setForm(EMPTY_FORM); setEditItem(null); setAddOpen(true) }
  const openEdit = (p) => { setForm({ ...p, selling_price: p.selling_price, cost_price: p.cost_price, stock_quantity: p.stock_quantity, min_stock_level: p.min_stock_level, reorder_quantity: p.reorder_quantity }); setEditItem(p.id); setAddOpen(true) }

  const saveProduct = () => {
    if (!form.name || !form.sku) return
    const newP = {
      ...form,
      id: editItem || String(Date.now()),
      selling_price: parseFloat(form.selling_price) || 0,
      cost_price: parseFloat(form.cost_price) || 0,
      stock_quantity: parseInt(form.stock_quantity) || 0,
      min_stock_level: parseInt(form.min_stock_level) || 0,
      reorder_quantity: parseInt(form.reorder_quantity) || 0,
      is_active: true,
      created_at: new Date().toISOString(),
      categories: { name: form.category_id || 'General', color: 'var(--blue)' },
      suppliers: { name: form.supplier_id || '' },
    }
    if (editItem) {
      setStore(products.map(p => p.id === editItem ? { ...p, ...newP } : p))
    } else {
      setStore([newP, ...products])
    }
    setAddOpen(false)
  }

  const deleteProduct = (id) => {
    if (confirm('Remove this product?')) setStore(products.filter(p => p.id !== id))
  }

  const doRestock = () => {
    const qty = parseInt(restockQty)
    if (!isNaN(qty) && qty > 0) {
      setStore(products.map(p => p.id === restockId ? { ...p, stock_quantity: p.stock_quantity + qty } : p))
      setRestockId(null); setRestockQty('')
    }
  }

  const catOptions = [{ value: 'all', label: 'All Categories' }, ...([...new Set(products.map(p => p.categories?.name).filter(Boolean))].map(c => ({ value: c, label: c })))]
  const statusOptions = [
    { value: 'all', label: 'All Status' },
    { value: 'in stock', label: 'In Stock' },
    { value: 'low', label: 'Low Stock' },
    { value: 'critical', label: 'Critical' },
    { value: 'out', label: 'Out of Stock' },
  ]

  const tableCols = [
    {
      key: 'name', label: 'Product',
      render: (v, row) => (
        <div>
          <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: 13 }}>{v}</div>
          <div style={{ fontSize: 11, color: 'var(--text-tertiary)', marginTop: 1 }}>{row.suppliers?.name}</div>
        </div>
      )
    },
    { key: 'sku', label: 'SKU', render: v => <code style={{ fontSize: 11, background: 'var(--bg)', padding: '2px 7px', borderRadius: 4, color: 'var(--text-secondary)' }}>{v}</code> },
    { key: 'categories', label: 'Category', render: v => v ? <Badge label={v.name} variant="blue" /> : '—' },
    {
      key: 'stock_quantity', label: 'Stock',
      render: (v, row) => {
        const pct = Math.min(100, Math.round((v / ((row.min_stock_level * 3) || 1)) * 100))
        const s = getStatus(v, row.min_stock_level)
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 110 }}>
            <div style={{ flex: 1, height: 4, background: 'var(--border)', borderRadius: 2, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${pct}%`, background: s.variant === 'success' ? 'var(--success)' : s.variant === 'warning' ? 'var(--warning)' : 'var(--danger)', transition: 'width 0.4s' }} />
            </div>
            <span style={{ fontSize: 12, fontWeight: 700, minWidth: 28, textAlign: 'right', color: s.variant === 'success' ? 'var(--text-primary)' : s.variant === 'warning' ? 'var(--warning)' : 'var(--danger)' }}>{v}</span>
          </div>
        )
      }
    },
    { key: 'min_stock_level', label: 'Min Level', render: v => <span style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>{v}</span> },
    { key: 'selling_price', label: 'Price', render: v => <span style={{ fontWeight: 700 }}>{fmt(v)}</span> },
    {
      key: 'stock_quantity', label: 'Status',
      render: (v, row) => { const s = getStatus(v, row.min_stock_level); return <Badge label={s.label} variant={s.variant} dot /> }
    },
    {
      key: 'id', label: 'Actions',
      render: (v, row) => (
        <div style={{ display: 'flex', gap: 4 }}>
          <Button variant="ghost" size="xs" onClick={() => { setRestockId(row.id); setRestockQty(String(row.reorder_quantity || 10)) }}>Restock</Button>
          <Button variant="ghost" size="xs" onClick={() => openEdit(row)}>Edit</Button>
          <Button variant="ghost" size="xs" onClick={() => deleteProduct(row.id)} style={{ color: 'var(--danger)' }}>Del</Button>
        </div>
      )
    },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <PageHeader
        title="Inventory"
        subtitle={`${filtered.length} of ${products.length} products`}
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={() => setViewMode(viewMode === 'table' ? 'grid' : 'table')}>
              {viewMode === 'table' ? <Grid size={14} /> : <List size={14} />}
              {viewMode === 'table' ? 'Grid' : 'Table'}
            </Button>
            <Button variant="primary" size="sm" icon={Plus} onClick={openAdd}>Add Product</Button>
          </>
        }
      />

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 200px', maxWidth: 300 }}>
          <Search size={13} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)', pointerEvents: 'none' }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products..." style={{ width: '100%', height: 36, padding: '0 12px 0 30px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', fontSize: 13, fontFamily: 'var(--font)', color: 'var(--text-primary)', background: 'var(--surface)', outline: 'none' }}
            onFocus={e => e.target.style.borderColor = 'var(--blue)'} onBlur={e => e.target.style.borderColor = 'var(--border)'} />
        </div>
        <Select value={catFilter} onChange={e => setCatFilter(e.target.value)} options={catOptions} style={{ flex: '0 0 160px' }} />
        <Select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} options={statusOptions} style={{ flex: '0 0 140px' }} />
      </div>

      {/* Summary row */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {[
          { label: `${products.length} Total`, v: 'blue' },
          { label: `${products.filter(p => getStatus(p.stock_quantity, p.min_stock_level).label === 'In Stock').length} In Stock`, v: 'success' },
          { label: `${products.filter(p => getStatus(p.stock_quantity, p.min_stock_level).label === 'Low Stock').length} Low`, v: 'warning' },
          { label: `${products.filter(p => ['Critical', 'Out of Stock'].includes(getStatus(p.stock_quantity, p.min_stock_level).label)).length} Critical`, v: 'danger' },
        ].map(b => <Badge key={b.label} label={b.label} variant={b.v} />)}
      </div>

      {/* Table or Grid */}
      {viewMode === 'table' ? (
        <Card padding="0">
          <Table columns={tableCols} data={filtered} />
        </Card>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 14 }}>
          {filtered.map(p => {
            const s = getStatus(p.stock_quantity, p.min_stock_level)
            return (
              <Card key={p.id} style={{ cursor: 'pointer' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                  <div style={{ width: 40, height: 40, borderRadius: 'var(--radius-md)', background: 'var(--bg)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Package size={18} style={{ color: 'var(--text-tertiary)' }} />
                  </div>
                  <Badge label={s.label} variant={s.variant} dot />
                </div>
                <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 2 }}>{p.name}</div>
                <div style={{ fontSize: 11, color: 'var(--text-tertiary)', marginBottom: 10 }}>{p.sku} · {p.categories?.name}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                  <span style={{ color: 'var(--text-tertiary)' }}>Stock</span>
                  <span style={{ fontWeight: 700, color: s.variant === 'danger' ? 'var(--danger)' : 'var(--text-primary)' }}>{p.stock_quantity} {p.unit}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 12 }}>
                  <span style={{ color: 'var(--text-tertiary)' }}>Price</span>
                  <span style={{ fontWeight: 700 }}>{fmt(p.selling_price)}</span>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <Button variant="primary" size="xs" style={{ flex: 1 }} onClick={() => { setRestockId(p.id); setRestockQty(String(p.reorder_quantity || 10)) }}>Restock</Button>
                  <Button variant="secondary" size="xs" onClick={() => openEdit(p)}>Edit</Button>
                </div>
              </Card>
            )
          })}
          {filtered.length === 0 && <div style={{ gridColumn: '1/-1', padding: 40, textAlign: 'center', color: 'var(--text-tertiary)' }}>No products found</div>}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title={editItem ? 'Edit Product' : 'Add New Product'} width={580}
        footer={<>
          <Button variant="secondary" onClick={() => setAddOpen(false)}>Cancel</Button>
          <Button variant="primary" onClick={saveProduct}>{editItem ? 'Save Changes' : 'Add Product'}</Button>
        </>}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Input label="Product Name *" value={form.name} onChange={e => f('name', e.target.value)} placeholder="Product name" />
            <Input label="SKU *" value={form.sku} onChange={e => f('sku', e.target.value)} placeholder="e.g. PROD-001" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Input label="Category" value={form.category_id} onChange={e => f('category_id', e.target.value)} placeholder="e.g. Electronics" />
            <Input label="Unit" value={form.unit} onChange={e => f('unit', e.target.value)} placeholder="pcs, kg, litres..." />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
            <Input label="Current Stock *" value={form.stock_quantity} onChange={e => f('stock_quantity', e.target.value)} type="number" placeholder="0" />
            <Input label="Min Level *" value={form.min_stock_level} onChange={e => f('min_stock_level', e.target.value)} type="number" placeholder="10" />
            <Input label="Reorder Qty" value={form.reorder_quantity} onChange={e => f('reorder_quantity', e.target.value)} type="number" placeholder="50" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Input label="Selling Price ($)" value={form.selling_price} onChange={e => f('selling_price', e.target.value)} type="number" placeholder="0.00" />
            <Input label="Cost Price ($)" value={form.cost_price} onChange={e => f('cost_price', e.target.value)} type="number" placeholder="0.00" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Input label="Supplier" value={form.supplier_id} onChange={e => f('supplier_id', e.target.value)} placeholder="Supplier name" />
            <Input label="Location" value={form.location} onChange={e => f('location', e.target.value)} placeholder="e.g. Aisle A-1" />
          </div>
          <Input label="Description" value={form.description} onChange={e => f('description', e.target.value)} placeholder="Optional description" />
        </div>
      </Modal>

      {/* Restock Modal */}
      <Modal open={!!restockId} onClose={() => { setRestockId(null); setRestockQty('') }} title="Restock Product" width={360}
        footer={<>
          <Button variant="secondary" onClick={() => { setRestockId(null); setRestockQty('') }}>Cancel</Button>
          <Button variant="primary" onClick={doRestock}>Confirm Restock</Button>
        </>}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {restockId && (() => {
            const p = products.find(x => x.id === restockId)
            return p ? (
              <div style={{ padding: 12, background: 'var(--bg)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', fontSize: 13 }}>
                <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{p.name}</div>
                <div style={{ color: 'var(--text-tertiary)', marginTop: 2 }}>Current stock: <strong>{p.stock_quantity}</strong> {p.unit}</div>
              </div>
            ) : null
          })()}
          <Input label="Quantity to Add" value={restockQty} onChange={e => setRestockQty(e.target.value)} type="number" placeholder="Enter quantity" />
          <div style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>
            New total: <strong>{parseInt(restockQty || 0) + (products.find(p => p.id === restockId)?.stock_quantity || 0)} units</strong>
          </div>
        </div>
      </Modal>
    </div>
  )
}
