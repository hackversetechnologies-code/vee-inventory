import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Package, ArrowLeftRight, Truck, BarChart3,
  Bell, Sparkles, Settings, LogOut, ChevronLeft, ChevronRight,
  Warehouse, Users, Tag, MapPin,
} from 'lucide-react'
import { useAppStore } from '@/store'
import { supabase } from '@/lib/supabase'
import { Avatar } from '@/components/ui'

const NAV = [
  { label: 'MENU', items: [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/inventory', icon: Package, label: 'Inventory' },
    { to: '/transactions', icon: ArrowLeftRight, label: 'Transactions' },
    { to: '/suppliers', icon: Truck, label: 'Suppliers' },
  ]},
  { label: 'MANAGE', items: [
    { to: '/categories', icon: Tag, label: 'Categories' },
    { to: '/locations', icon: MapPin, label: 'Locations' },
    { to: '/team', icon: Users, label: 'Team' },
  ]},
  { label: 'INTELLIGENCE', items: [
    { to: '/analytics', icon: BarChart3, label: 'Analytics' },
    { to: '/alerts', icon: Bell, label: 'Alerts', badge: true },
    { to: '/ai', icon: Sparkles, label: 'AI Assistant' },
  ]},
]

export default function Sidebar({ mobile, mobileOpen, setMobileOpen }) {
  const { profile, business, sidebarCollapsed, setSidebarCollapsed, clearAuth, getLowStockCount, getOutOfStockCount, theme } = useAppStore()
  const navigate = useNavigate()
  const collapsed = mobile ? false : sidebarCollapsed
  const alertCount = getLowStockCount() + getOutOfStockCount()

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    clearAuth()
    navigate('/login')
  }

  const sidebarStyle = {
    width: collapsed ? 64 : 240,
    minWidth: collapsed ? 64 : 240,
    background: 'var(--sidebar-bg)',
    borderRight: '1px solid var(--sidebar-border)',
    display: 'flex',
    flexDirection: 'column',
    transition: 'width 0.2s cubic-bezier(0.4,0,0.2,1), min-width 0.2s cubic-bezier(0.4,0,0.2,1)',
    overflow: 'hidden',
    flexShrink: 0,
    height: '100vh',
    position: mobile ? 'fixed' : 'relative',
    left: mobile ? (mobileOpen ? 0 : -260) : 'auto',
    top: 0, bottom: 0, zIndex: mobile ? 300 : 'auto',
  }

  const content = (
    <aside style={sidebarStyle}>
      {/* Logo */}
      <div style={{ height: 64, display: 'flex', alignItems: 'center', padding: '0 16px', borderBottom: '1px solid var(--sidebar-border)', flexShrink: 0, gap: 10 }}>
        <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <rect x="1" y="5" width="7" height="8" rx="1.5" fill="white" opacity="0.9"/>
            <rect x="10" y="1" width="7" height="8" rx="1.5" fill="white"/>
            <rect x="10" y="11" width="7" height="6" rx="1.5" fill="white" opacity="0.7"/>
          </svg>
        </div>
        {!collapsed && (
          <div>
            <div style={{ fontSize: 17, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.4px', lineHeight: 1.2 }}>VEE</div>
            <div style={{ fontSize: 10, color: 'var(--text-tertiary)', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 160 }}>
              {business?.name || 'Inventory'}
            </div>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', padding: '10px 8px' }}>
        {NAV.map(section => (
          <div key={section.label} style={{ marginBottom: 4 }}>
            {!collapsed && (
              <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--sidebar-label)', letterSpacing: '0.9px', padding: '10px 10px 6px', textTransform: 'uppercase' }}>
                {section.label}
              </div>
            )}
            {section.items.map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => mobile && setMobileOpen(false)}
                style={({ isActive }) => ({
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: collapsed ? '9px 10px' : '8px 10px',
                  borderRadius: 8,
                  marginBottom: 2,
                  textDecoration: 'none',
                  color: isActive ? 'var(--sidebar-item-active-text)' : 'var(--sidebar-item-text)',
                  background: isActive ? 'var(--sidebar-item-active-bg)' : 'transparent',
                  transition: 'all var(--transition)',
                  justifyContent: collapsed ? 'center' : 'flex-start',
                  position: 'relative',
                })}
                onMouseEnter={e => {
                  if (!e.currentTarget.style.background.includes('blue')) {
                    e.currentTarget.style.background = 'var(--bg)'
                  }
                }}
                onMouseLeave={e => {
                  if (!e.currentTarget.classList.contains('active')) {
                    e.currentTarget.style.background = 'transparent'
                  }
                }}
                title={collapsed ? item.label : undefined}
              >
                {({ isActive }) => (
                  <>
                    <item.icon size={16} style={{ flexShrink: 0, color: isActive ? 'var(--blue)' : 'var(--sidebar-item-icon)' }} />
                    {!collapsed && (
                      <span style={{ fontSize: 13, fontWeight: isActive ? 700 : 500, flex: 1 }}>{item.label}</span>
                    )}
                    {!collapsed && item.badge && alertCount > 0 && (
                      <span style={{ background: 'var(--danger)', color: '#fff', borderRadius: 10, fontSize: 10, fontWeight: 700, padding: '1px 6px', minWidth: 18, textAlign: 'center' }}>
                        {alertCount}
                      </span>
                    )}
                    {collapsed && item.badge && alertCount > 0 && (
                      <span style={{ position: 'absolute', top: 4, right: 4, width: 7, height: 7, borderRadius: '50%', background: 'var(--danger)' }} />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {/* Bottom */}
      <div style={{ padding: '8px', borderTop: '1px solid var(--sidebar-border)', flexShrink: 0 }}>
        <NavLink to="/settings" style={({ isActive }) => ({
          display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', borderRadius: 8,
          textDecoration: 'none', color: 'var(--sidebar-item-text)', background: 'transparent',
          marginBottom: 2, justifyContent: collapsed ? 'center' : 'flex-start',
        })}>
          {({ isActive }) => (
            <>
              <Settings size={15} style={{ color: 'var(--sidebar-item-icon)', flexShrink: 0 }} />
              {!collapsed && <span style={{ fontSize: 13, fontWeight: 500 }}>Settings</span>}
            </>
          )}
        </NavLink>

        <button onClick={handleSignOut} style={{
          display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', borderRadius: 8,
          width: '100%', border: 'none', background: 'transparent', cursor: 'pointer',
          color: 'var(--text-tertiary)', justifyContent: collapsed ? 'center' : 'flex-start',
          marginBottom: 8,
        }}
          onMouseEnter={e => e.currentTarget.style.background = 'var(--danger-light)'}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
        >
          <LogOut size={15} style={{ flexShrink: 0 }} />
          {!collapsed && <span style={{ fontSize: 13, fontWeight: 500 }}>Log Out</span>}
        </button>

        {/* User */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', borderRadius: 8, background: 'var(--bg)', borderTop: 'none' }}>
          <Avatar name={profile?.full_name || 'Admin'} size={28} />
          {!collapsed && (
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{profile?.full_name || 'Admin'}</div>
              <div style={{ fontSize: 11, color: 'var(--text-tertiary)', textTransform: 'capitalize' }}>{profile?.role || 'Owner'}</div>
            </div>
          )}
        </div>

        {/* Collapse toggle — desktop only */}
        {!mobile && (
          <button
            onClick={() => setSidebarCollapsed(!collapsed)}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', padding: '6px', borderRadius: 8, border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--text-tertiary)', marginTop: 4 }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--bg)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
          >
            {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
          </button>
        )}
      </div>
    </aside>
  )

  if (mobile) {
    return (
      <>
        {mobileOpen && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 299 }} onClick={() => setMobileOpen(false)} />
        )}
        {content}
      </>
    )
  }
  return content
}
