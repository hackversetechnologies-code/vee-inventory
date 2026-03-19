import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  BarChart, Bar, AreaChart, Area, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts'
import { Package, TrendingUp, AlertTriangle, DollarSign, ArrowRight, MoreHorizontal } from 'lucide-react'
import { useAppStore, DEMO_PRODUCTS, DEMO_TRANSACTIONS, DEMO_BUSINESS, SALES_DATA } from '@/store'
import { StatCard, Card, Badge, Avatar, Table, GaugeChart, Button, PageHeader } from '@/components/ui'
import { format } from 'date-fns'

const fmt = (n) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n)
const fmtShort = (n) => n >= 1000 ? `$${(n / 1000).toFixed(0)}k` : `$${n}`

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="custom-tooltip">
      <p style={{ fontSize: 11, color: 'var(--text-tertiary)', marginBottom: 4 }}>{label}</p>
      <p style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>{fmt(payload[0].value)}</p>
    </div>
  )
}

export default function Dashboard() {
  const navigate = useNavigate()
  const { products, transactions, business, setProducts, setTransactions } = useAppStore()

  // Use demo data if no real data
  const prods = products.length > 0 ? products : DEMO_PRODUCTS
  const txns = transactions.length > 0 ? transactions : DEMO_TRANSACTIONS
  const biz = business || DEMO_BUSINESS

  const totalValue = prods.reduce((s, p) => s + p.stock_quantity * p.selling_price, 0)
  const monthRevenue = txns.filter(t => t.type === 'sale').reduce((s, t) => s + t.total_amount, 0)
  const lowStock = prods.filter(p => p.stock_quantity > 0 && p.stock_quantity <= p.min_stock_level)
  const outOfStock = prods.filter(p => p.stock_quantity === 0)
  const totalCost = prods.reduce((s, p) => s + p.stock_quantity * p.cost_price, 0)
  const totalWages = 12100

  const statusCols = [
    {
      key: 'customer_name', label: 'Customer',
      render: (v, row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Avatar name={v || 'Unknown'} size={28} />
          <span style={{ fontSize: 13, fontWeight: 500 }}>{v}</span>
        </div>
      )
    },
    { key: 'reference_number', label: 'Ref #', render: v => <code style={{ fontSize: 12, background: 'var(--bg)', padding: '2px 6px', borderRadius: 4, color: 'var(--text-secondary)' }}>{v}</code> },
    { key: 'total_amount', label: 'Amount', render: v => <span style={{ fontWeight: 700 }}>{fmt(v)}</span> },
    {
      key: 'status', label: 'Status',
      render: v => {
        const map = { completed: { label: 'Paid', variant: 'success' }, pending: { label: 'Pending', variant: 'warning' }, refunded: { label: 'Refunded', variant: 'danger' } }
        const s = map[v] || map.pending
        return <Badge label={s.label} variant={s.variant} dot />
      }
    },
    {
      key: 'created_at', label: 'Date',
      render: v => <span style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>{format(new Date(v), 'MMM d, h:mm a')}</span>
    },
  ]

  // Gauges: expenses vs salary vs wages in proportion
  const expGauge = 65 // 65% of budget
  const salGauge = 40
  const wageGauge = 75

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Top stat cards — Swift Track style with gauges */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
        {/* Total Expenses card */}
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-tertiary)', fontWeight: 500, marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total Expenses</div>
              <div style={{ fontSize: 10, color: 'var(--text-tertiary)', marginBottom: 4 }}>{biz.currency}</div>
              <div style={{ fontSize: 26, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.5px' }}>{fmt(totalCost)}</div>
              <div style={{ marginTop: 8 }}>
                <span style={{ fontSize: 11, color: 'var(--blue)', fontWeight: 700 }}>+{expGauge}%</span>
                <span style={{ fontSize: 11, color: 'var(--text-tertiary)', marginLeft: 4 }}>vs budget</span>
              </div>
            </div>
            <GaugeChart value={expGauge} max={100} color="var(--blue)" size={72} />
          </div>
        </Card>

        {/* Total Salaries */}
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-tertiary)', fontWeight: 500, marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total Salaries</div>
              <div style={{ fontSize: 10, color: 'var(--text-tertiary)', marginBottom: 4 }}>{biz.currency}</div>
              <div style={{ fontSize: 26, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.5px' }}>{fmt(totalWages)}</div>
              <div style={{ marginTop: 8 }}>
                <span style={{ fontSize: 11, color: 'var(--danger)', fontWeight: 700 }}>-20%</span>
                <span style={{ fontSize: 11, color: 'var(--text-tertiary)', marginLeft: 4 }}>vs last month</span>
              </div>
            </div>
            <GaugeChart value={salGauge} max={100} color="#F97316" size={72} />
          </div>
        </Card>

        {/* Revenue */}
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-tertiary)', fontWeight: 500, marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total Revenue</div>
              <div style={{ fontSize: 10, color: 'var(--text-tertiary)', marginBottom: 4 }}>{biz.currency}</div>
              <div style={{ fontSize: 26, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.5px' }}>{fmt(monthRevenue)}</div>
              <div style={{ marginTop: 8 }}>
                <span style={{ fontSize: 11, color: 'var(--success)', fontWeight: 700 }}>+56%</span>
                <span style={{ fontSize: 11, color: 'var(--text-tertiary)', marginLeft: 4 }}>vs last month</span>
              </div>
            </div>
            <GaugeChart value={wageGauge} max={100} color="var(--blue)" size={72} />
          </div>
        </Card>

        {/* Stock alerts */}
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
            <div style={{ fontSize: 11, color: 'var(--text-tertiary)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Stock Alerts</div>
            <AlertTriangle size={14} style={{ color: outOfStock.length > 0 ? 'var(--danger)' : 'var(--warning)' }} />
          </div>
          <div style={{ fontSize: 26, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.5px', marginBottom: 4 }}>{lowStock.length + outOfStock.length}</div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {outOfStock.length > 0 && <Badge label={`${outOfStock.length} Out of stock`} variant="danger" dot />}
            {lowStock.length > 0 && <Badge label={`${lowStock.length} Low stock`} variant="warning" dot />}
            {outOfStock.length === 0 && lowStock.length === 0 && <Badge label="All clear" variant="success" dot />}
          </div>
        </Card>
      </div>

      {/* Middle row: Chart + Tracking */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 16 }}>

        {/* Expenses by Year bar chart */}
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div>
              <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--text-primary)' }}>Revenue by Month</div>
              <div style={{ fontSize: 12, color: 'var(--text-tertiary)', marginTop: 2 }}>Monthly sales performance</div>
            </div>
            <button style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '5px 10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', background: 'var(--bg)', fontSize: 12, color: 'var(--text-secondary)', cursor: 'pointer', fontFamily: 'var(--font)' }}>
              Last Year <span style={{ fontSize: 10 }}>▼</span>
            </button>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={SALES_DATA} barSize={22}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'var(--text-tertiary)', fontFamily: 'var(--font)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: 'var(--text-tertiary)', fontFamily: 'var(--font)' }} axisLine={false} tickLine={false} tickFormatter={fmtShort} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'var(--bg)' }} />
              <Bar dataKey="sales" fill="var(--blue)" radius={[6, 6, 0, 0]}
                label={false}
              />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Tracking Delivery panel */}
        <Card padding="0">
          <div style={{ padding: '16px 18px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>Stock Overview</div>
              <div style={{ fontSize: 11, color: 'var(--text-tertiary)', marginTop: 2 }}>Live inventory status</div>
            </div>
            <MoreHorizontal size={16} style={{ color: 'var(--text-tertiary)' }} />
          </div>

          {/* Mini map-like visual replaced with stock viz */}
          <div style={{ margin: '12px 18px', background: 'var(--bg)', borderRadius: 'var(--radius-md)', overflow: 'hidden', border: '1px solid var(--border)', height: 100 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={SALES_DATA.slice(0, 8)} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="stockGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--blue)" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="var(--blue)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="orders" stroke="var(--blue)" strokeWidth={2} fill="url(#stockGrad)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div style={{ padding: '0 18px 14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>Active Products</span>
              <span style={{ fontSize: 12, fontWeight: 700 }}>{prods.length}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>Total Units</span>
              <span style={{ fontSize: 12, fontWeight: 700 }}>{prods.reduce((s, p) => s + p.stock_quantity, 0).toLocaleString()}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>In Stock</span>
              <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--success)' }}>{prods.filter(p => p.stock_quantity > p.min_stock_level).length} items</span>
            </div>
            <div style={{ height: 1, background: 'var(--border)', margin: '10px 0' }} />

            {/* Driver-style latest transaction */}
            {txns[0] && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', background: 'var(--bg)', borderRadius: 'var(--radius-md)' }}>
                <Avatar name={txns[0].profiles?.full_name || 'Staff'} size={30} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 10, color: 'var(--text-tertiary)', fontWeight: 500 }}>Last processed by</div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{txns[0].profiles?.full_name || 'Staff'}</div>
                </div>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Bottom row: inventory + trips-style chart */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>

        {/* Total Products panel — like Total Trips */}
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>Inventory Summary</div>
              <div style={{ fontSize: 11, color: 'var(--text-tertiary)', marginTop: 2 }}>All product categories</div>
            </div>
            <MoreHorizontal size={16} style={{ color: 'var(--text-tertiary)', cursor: 'pointer' }} />
          </div>
          <div style={{ fontSize: 36, fontWeight: 900, color: 'var(--text-primary)', letterSpacing: '-1px', marginBottom: 4 }}>
            {prods.length}
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 14 }}>
            Total products tracked &nbsp;·&nbsp; <span style={{ color: 'var(--blue)', fontWeight: 700 }}>{lowStock.length + outOfStock.length} alerts</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 14 }}>
            {[
              { label: 'In Stock', value: prods.filter(p => p.stock_quantity > p.min_stock_level).length, color: 'var(--success)' },
              { label: 'Low Stock', value: lowStock.length, color: 'var(--warning)' },
              { label: 'Out of Stock', value: outOfStock.length, color: 'var(--danger)' },
              { label: 'Total SKUs', value: prods.length, color: 'var(--blue)' },
            ].map(item => (
              <div key={item.label} style={{ padding: '10px 12px', background: 'var(--bg)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
                <div style={{ fontSize: 18, fontWeight: 800, color: item.color }}>{item.value}</div>
                <div style={{ fontSize: 11, color: 'var(--text-tertiary)', marginTop: 2 }}>{item.label}</div>
              </div>
            ))}
          </div>

          <Button variant="outline" size="sm" onClick={() => navigate('/inventory')} style={{ width: '100%' }}>
            View Inventory
          </Button>
        </Card>

        {/* Orders by Month curve — like Trips by Year */}
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>Orders by Month</div>
              <div style={{ fontSize: 11, color: 'var(--text-tertiary)', marginTop: 2 }}>Transaction trend this year</div>
            </div>
            <button style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '5px 10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', background: 'var(--bg)', fontSize: 12, color: 'var(--text-secondary)', cursor: 'pointer', fontFamily: 'var(--font)' }}>
              Last Year <span style={{ fontSize: 10 }}>▼</span>
            </button>
          </div>

          {/* Peak callout like the 75% label in Swift Track */}
          <div style={{ position: 'relative' }}>
            <div style={{ position: 'absolute', top: 8, left: '40%', transform: 'translateX(-50%)', background: 'var(--blue)', color: '#fff', fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20, zIndex: 1, whiteSpace: 'nowrap' }}>
              Peak: {Math.max(...SALES_DATA.map(d => d.orders))} orders
            </div>
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={SALES_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: 'var(--text-tertiary)', fontFamily: 'var(--font)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: 'var(--text-tertiary)', fontFamily: 'var(--font)' }} axisLine={false} tickLine={false} />
                <Tooltip formatter={(v) => [v, 'Orders']} contentStyle={{ fontFamily: 'var(--font)', borderRadius: 10, border: '1px solid var(--border)' }} />
                <Line type="monotone" dataKey="orders" stroke="var(--blue)" strokeWidth={2.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Recent Transactions */}
      <Card padding="0">
        <div style={{ padding: '16px 18px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>Recent Transactions</div>
            <div style={{ fontSize: 11, color: 'var(--text-tertiary)', marginTop: 2 }}>Latest activity</div>
          </div>
          <Button variant="ghost" size="sm" onClick={() => navigate('/transactions')}>
            View All <ArrowRight size={13} />
          </Button>
        </div>
        <Table columns={statusCols} data={txns.slice(0, 5)} />
      </Card>
    </div>
  )
}
