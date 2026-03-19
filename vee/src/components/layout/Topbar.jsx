import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Search, Bell, Sun, Moon, Menu } from 'lucide-react'
import { useAppStore } from '@/store'
import { Avatar } from '@/components/ui'

const PAGE_TITLES = {
  '/dashboard': 'Dashboard',
  '/inventory': 'Inventory',
  '/transactions': 'Transactions',
  '/suppliers': 'Suppliers',
  '/categories': 'Categories',
  '/locations': 'Locations',
  '/team': 'Team',
  '/analytics': 'Analytics & Reports',
  '/alerts': 'Alerts',
  '/ai': 'AI Assistant',
  '/settings': 'Settings',
}

export default function Topbar({ setMobileOpen }) {
  const location = useLocation()
  const navigate = useNavigate()
  const { profile, business, theme, toggleTheme, products, getLowStockCount, getOutOfStockCount } = useAppStore()
  const [notifOpen, setNotifOpen] = useState(false)
  const [search, setSearch] = useState('')

  const alertCount = getLowStockCount() + getOutOfStockCount()
  const criticalProducts = products.filter(p => p.stock_quantity <= p.min_stock_level)
  const title = PAGE_TITLES[location.pathname] || 'VEE'

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })

  return (
    <header style={{
      height: 64, background: 'var(--surface)', borderBottom: '1px solid var(--border)',
      display: 'flex', alignItems: 'center', gap: 12, padding: '0 20px',
      flexShrink: 0, position: 'sticky', top: 0, zIndex: 100,
    }}>
      {/* Mobile hamburger */}
      <button
        onClick={() => setMobileOpen(true)}
        style={{ display: 'none', background: 'none', border: 'none', cursor: 'pointer', padding: 6, color: 'var(--text-secondary)', borderRadius: 8 }}
        id="mobile-menu-btn"
        className="mobile-only"
      >
        <Menu size={18} />
      </button>

      {/* Title */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 17, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.3px', lineHeight: 1.2 }}>{title}</div>
        <div style={{ fontSize: 11, color: 'var(--text-tertiary)', marginTop: 1 }}>{today}</div>
      </div>

      {/* Search */}
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', maxWidth: 280, flex: '0 1 280px' }}>
        <Search size={13} style={{ position: 'absolute', left: 10, color: 'var(--text-tertiary)', pointerEvents: 'none' }} />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search..."
          style={{
            width: '100%', height: 34, padding: '0 12px 0 30px', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-full)', fontSize: 13, fontFamily: 'var(--font)',
            color: 'var(--text-primary)', background: 'var(--bg)', outline: 'none',
            transition: 'border-color var(--transition)',
          }}
          onFocus={e => { e.target.style.borderColor = 'var(--blue)'; e.target.style.background = 'var(--surface)' }}
          onBlur={e => { e.target.style.borderColor = 'var(--border)'; e.target.style.background = 'var(--bg)' }}
        />
      </div>

      {/* Theme toggle */}
      <button
        onClick={toggleTheme}
        style={{ width: 34, height: 34, borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', background: 'var(--bg)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', transition: 'all var(--transition)', flexShrink: 0 }}
        onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-hover)'}
        onMouseLeave={e => e.currentTarget.style.background = 'var(--bg)'}
      >
        {theme === 'light' ? <Moon size={14} /> : <Sun size={14} />}
      </button>

      {/* Notifications */}
      <div style={{ position: 'relative', flexShrink: 0 }}>
        <button
          onClick={() => setNotifOpen(!notifOpen)}
          style={{ width: 34, height: 34, borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', background: 'var(--bg)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', position: 'relative', transition: 'all var(--transition)' }}
          onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-hover)'}
          onMouseLeave={e => e.currentTarget.style.background = 'var(--bg)'}
        >
          <Bell size={14} />
          {alertCount > 0 && (
            <span style={{ position: 'absolute', top: -1, right: -1, width: 14, height: 14, borderRadius: '50%', background: 'var(--danger)', color: '#fff', fontSize: 9, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1.5px solid var(--surface)' }}>
              {alertCount > 9 ? '9+' : alertCount}
            </span>
          )}
        </button>

        {notifOpen && (
          <>
            <div style={{ position: 'fixed', inset: 0, zIndex: 99 }} onClick={() => setNotifOpen(false)} />
            <div style={{ position: 'absolute', right: 0, top: 42, width: 320, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-lg)', zIndex: 200, animation: 'fadeIn 0.15s ease' }}>
              <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>Alerts</span>
                <button onClick={() => navigate('/alerts')} style={{ fontSize: 11, color: 'var(--blue)', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font)', fontWeight: 600 }}>View All</button>
              </div>
              <div style={{ maxHeight: 320, overflowY: 'auto' }}>
                {criticalProducts.length === 0 ? (
                  <div style={{ padding: '24px 16px', textAlign: 'center', color: 'var(--text-tertiary)', fontSize: 13 }}>All products are well stocked</div>
                ) : criticalProducts.slice(0, 8).map(p => {
                  const oos = p.stock_quantity === 0
                  return (
                    <div key={p.id} style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', gap: 10, alignItems: 'center' }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: oos ? 'var(--danger)' : 'var(--warning)', flexShrink: 0, marginTop: 2 }} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</div>
                        <div style={{ fontSize: 11, color: oos ? 'var(--danger)' : 'var(--warning)' }}>{oos ? 'Out of stock' : `Low stock — ${p.stock_quantity} left`}</div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </>
        )}
      </div>

      {/* User */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0, cursor: 'pointer', padding: '4px 8px', borderRadius: 'var(--radius-md)' }}
        onMouseEnter={e => e.currentTarget.style.background = 'var(--bg)'}
        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
        onClick={() => navigate('/settings')}
      >
        <Avatar name={profile?.full_name || 'Admin'} size={30} />
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.2 }}>{profile?.full_name?.split(' ')[0] || 'Admin'}</span>
          <span style={{ fontSize: 10, color: 'var(--text-tertiary)', textTransform: 'capitalize' }}>{profile?.role || 'Owner'}</span>
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          #mobile-menu-btn { display: flex !important; }
        }
      `}</style>
    </header>
  )
}
