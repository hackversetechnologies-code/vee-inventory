import { useState, forwardRef } from 'react'
import { clsx } from 'clsx'

// ─── Button ───────────────────────────────────
export function Button({
  children, variant = 'primary', size = 'md',
  onClick, disabled, loading, icon: Icon,
  iconRight, fullWidth, className, type = 'button', ...props
}) {
  const base = 'inline-flex items-center justify-center gap-2 font-semibold rounded-[var(--radius-md)] transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed select-none whitespace-nowrap'

  const variants = {
    primary:   'bg-[var(--blue)] text-white hover:bg-[var(--blue-dark)] shadow-sm',
    secondary: 'bg-[var(--surface)] text-[var(--text-primary)] border border-[var(--border)] hover:bg-[var(--bg)] shadow-xs',
    ghost:     'text-[var(--text-secondary)] hover:bg-[var(--bg)] hover:text-[var(--text-primary)]',
    danger:    'bg-[var(--danger)] text-white hover:opacity-90',
    outline:   'border border-[var(--blue)] text-[var(--blue)] hover:bg-[var(--blue-light)]',
    success:   'bg-[var(--success)] text-white hover:opacity-90',
  }

  const sizes = {
    xs: 'h-7 px-3 text-xs gap-1.5',
    sm: 'h-8 px-3.5 text-[13px]',
    md: 'h-9 px-4 text-sm',
    lg: 'h-11 px-5 text-[15px]',
    xl: 'h-12 px-6 text-base',
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={clsx(base, variants[variant], sizes[size], fullWidth && 'w-full', className)}
      style={{ fontFamily: 'var(--font)' }}
      {...props}
    >
      {loading ? (
        <span style={{ width: 14, height: 14, border: '2px solid currentColor', borderTopColor: 'transparent', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite' }} />
      ) : Icon ? (
        <Icon size={size === 'xs' ? 12 : size === 'sm' ? 13 : size === 'lg' ? 17 : 14} />
      ) : null}
      {children}
      {iconRight && <iconRight size={14} />}
    </button>
  )
}

// ─── Input ───────────────────────────────────
export const Input = forwardRef(function Input({
  label, error, hint, icon: Icon, iconRight,
  className, containerClassName, ...props
}, ref) {
  return (
    <div className={clsx('flex flex-col gap-1.5', containerClassName)}>
      {label && (
        <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', letterSpacing: '0.3px' }}>
          {label}
        </label>
      )}
      <div style={{ position: 'relative' }}>
        {Icon && (
          <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)', display: 'flex', pointerEvents: 'none' }}>
            <Icon size={14} />
          </span>
        )}
        <input
          ref={ref}
          style={{
            width: '100%',
            height: 36,
            padding: Icon ? '0 12px 0 32px' : iconRight ? '0 32px 0 12px' : '0 12px',
            border: `1px solid ${error ? 'var(--danger)' : 'var(--border)'}`,
            borderRadius: 'var(--radius-md)',
            fontSize: 13,
            fontFamily: 'var(--font)',
            color: 'var(--text-primary)',
            background: 'var(--surface)',
            outline: 'none',
            transition: 'border-color var(--transition)',
          }}
          onFocus={e => { e.target.style.borderColor = error ? 'var(--danger)' : 'var(--blue)'; e.target.style.boxShadow = error ? '0 0 0 3px rgba(220,38,38,0.08)' : '0 0 0 3px rgba(37,99,235,0.08)' }}
          onBlur={e => { e.target.style.borderColor = error ? 'var(--danger)' : 'var(--border)'; e.target.style.boxShadow = 'none' }}
          {...props}
          className={className}
        />
        {iconRight && (
          <span style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)', display: 'flex' }}>
            <iconRight size={14} />
          </span>
        )}
      </div>
      {error && <span style={{ fontSize: 11, color: 'var(--danger)', fontWeight: 500 }}>{error}</span>}
      {hint && !error && <span style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>{hint}</span>}
    </div>
  )
})

// ─── Textarea ───────────────────────────────
export function Textarea({ label, error, ...props }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {label && <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' }}>{label}</label>}
      <textarea
        style={{
          padding: '8px 12px', border: `1px solid ${error ? 'var(--danger)' : 'var(--border)'}`,
          borderRadius: 'var(--radius-md)', fontSize: 13, fontFamily: 'var(--font)',
          color: 'var(--text-primary)', background: 'var(--surface)', outline: 'none',
          resize: 'vertical', minHeight: 80, transition: 'border-color var(--transition)',
        }}
        onFocus={e => e.target.style.borderColor = 'var(--blue)'}
        onBlur={e => e.target.style.borderColor = error ? 'var(--danger)' : 'var(--border)'}
        {...props}
      />
    </div>
  )
}

// ─── Select ───────────────────────────────────
export function Select({ label, options = [], error, ...props }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {label && <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' }}>{label}</label>}
      <select
        style={{
          height: 36, padding: '0 12px', border: `1px solid ${error ? 'var(--danger)' : 'var(--border)'}`,
          borderRadius: 'var(--radius-md)', fontSize: 13, fontFamily: 'var(--font)',
          color: 'var(--text-primary)', background: 'var(--surface)', outline: 'none', cursor: 'pointer',
        }}
        {...props}
      >
        {options.map(o => (
          <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>
        ))}
      </select>
    </div>
  )
}

// ─── Card ────────────────────────────────────
export function Card({ children, className, style, onClick, padding = '20px' }) {
  return (
    <div
      onClick={onClick}
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--shadow-sm)',
        padding,
        transition: 'var(--transition)',
        cursor: onClick ? 'pointer' : 'default',
        ...style,
      }}
      onMouseEnter={onClick ? e => { e.currentTarget.style.boxShadow = 'var(--shadow-md)'; e.currentTarget.style.transform = 'translateY(-1px)' } : undefined}
      onMouseLeave={onClick ? e => { e.currentTarget.style.boxShadow = 'var(--shadow-sm)'; e.currentTarget.style.transform = 'none' } : undefined}
      className={className}
    >
      {children}
    </div>
  )
}

// ─── Badge ───────────────────────────────────
export function Badge({ label, variant = 'default', size = 'sm', dot }) {
  const variants = {
    default: { bg: 'var(--bg)', color: 'var(--text-secondary)', border: 'var(--border)' },
    blue:    { bg: 'var(--blue-light)', color: 'var(--blue)', border: 'transparent' },
    success: { bg: 'var(--success-light)', color: 'var(--success)', border: 'transparent' },
    warning: { bg: 'var(--warning-light)', color: 'var(--warning)', border: 'transparent' },
    danger:  { bg: 'var(--danger-light)', color: 'var(--danger)', border: 'transparent' },
    info:    { bg: 'var(--info-light)', color: 'var(--info)', border: 'transparent' },
  }
  const v = variants[variant] || variants.default
  const pad = size === 'sm' ? '2px 8px' : '4px 12px'
  const fs = size === 'sm' ? 11 : 12

  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      padding: pad, borderRadius: 'var(--radius-full)',
      background: v.bg, color: v.color, border: `1px solid ${v.border}`,
      fontSize: fs, fontWeight: 600, whiteSpace: 'nowrap', lineHeight: 1.5,
    }}>
      {dot && <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'currentColor', flexShrink: 0 }} />}
      {label}
    </span>
  )
}

// ─── Modal ───────────────────────────────────
export function Modal({ open, onClose, title, children, width = 520, footer }) {
  if (!open) return null
  return (
    <div
      style={{ position: 'fixed', inset: 0, background: 'rgba(13,17,23,0.5)', backdropFilter: 'blur(4px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}
      onClick={onClose}
    >
      <div
        style={{ background: 'var(--surface)', borderRadius: 'var(--radius-xl)', width: '100%', maxWidth: width, maxHeight: '90vh', display: 'flex', flexDirection: 'column', boxShadow: 'var(--shadow-lg)', animation: 'fadeIn 0.15s ease' }}
        onClick={e => e.stopPropagation()}
      >
        <div style={{ padding: '18px 24px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>{title}</h3>
          <button onClick={onClose} style={{ width: 28, height: 28, borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-tertiary)', fontSize: 16, lineHeight: 1 }}>×</button>
        </div>
        <div style={{ padding: 24, overflowY: 'auto', flex: 1 }}>{children}</div>
        {footer && <div style={{ padding: '16px 24px', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'flex-end', gap: 10, flexShrink: 0 }}>{footer}</div>}
      </div>
    </div>
  )
}

// ─── Stat Card ───────────────────────────────
export function StatCard({ label, value, change, subtext, accent = 'blue', chart }) {
  const accents = {
    blue: 'var(--blue)',
    success: 'var(--success)',
    warning: 'var(--warning)',
    danger: 'var(--danger)',
    info: 'var(--info)',
  }
  const color = accents[accent] || accents.blue
  const isUp = change > 0
  const isDown = change < 0

  return (
    <Card>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 }}>
        <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)' }}>{label}</div>
        {change !== undefined && (
          <span style={{
            fontSize: 11, fontWeight: 700, padding: '2px 7px', borderRadius: 'var(--radius-full)',
            background: isUp ? 'var(--success-light)' : isDown ? 'var(--danger-light)' : 'var(--bg)',
            color: isUp ? 'var(--success)' : isDown ? 'var(--danger)' : 'var(--text-tertiary)',
          }}>
            {isUp ? '↑' : isDown ? '↓' : '–'} {Math.abs(change)}%
          </span>
        )}
      </div>
      <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1, marginBottom: 4, letterSpacing: '-0.5px' }}>{value}</div>
      {subtext && <div style={{ fontSize: 12, color: 'var(--text-tertiary)', marginBottom: chart ? 12 : 0 }}>{subtext}</div>}
      {chart}
    </Card>
  )
}

// ─── Avatar ───────────────────────────────────
export function Avatar({ name = 'U', size = 32, src }) {
  const colors = ['#2563EB', '#16A34A', '#D97706', '#DC2626', '#7C3AED', '#0EA5E9', '#DB2777']
  const color = colors[(name.charCodeAt(0) || 0) % colors.length]
  const initials = name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()

  if (src) return <img src={src} alt={name} style={{ width: size, height: size, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} />

  return (
    <div style={{
      width: size, height: size, borderRadius: '50%', background: color,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: '#fff', fontSize: size * 0.36, fontWeight: 700,
      fontFamily: 'var(--font)', flexShrink: 0,
    }}>
      {initials}
    </div>
  )
}

// ─── Toggle / Switch ──────────────────────────
export function Toggle({ checked, onChange, label }) {
  return (
    <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', userSelect: 'none' }}>
      <div
        onClick={() => onChange(!checked)}
        style={{
          width: 40, height: 22, borderRadius: 11, position: 'relative',
          background: checked ? 'var(--blue)' : 'var(--border-strong)',
          transition: 'background var(--transition)', flexShrink: 0,
        }}
      >
        <div style={{
          position: 'absolute', top: 2, left: checked ? 20 : 2,
          width: 18, height: 18, borderRadius: '50%', background: '#fff',
          boxShadow: '0 1px 4px rgba(0,0,0,0.2)',
          transition: 'left var(--transition)',
        }} />
      </div>
      {label && <span style={{ fontSize: 13, color: 'var(--text-primary)', fontWeight: 500 }}>{label}</span>}
    </label>
  )
}

// ─── Empty State ──────────────────────────────
export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div style={{ textAlign: 'center', padding: '48px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
      {Icon && <div style={{ width: 48, height: 48, borderRadius: 12, background: 'var(--bg)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-tertiary)' }}><Icon size={22} /></div>}
      <div>
        <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>{title}</div>
        {description && <div style={{ fontSize: 13, color: 'var(--text-tertiary)', maxWidth: 280, margin: '0 auto' }}>{description}</div>}
      </div>
      {action}
    </div>
  )
}

// ─── Table ────────────────────────────────────
export function Table({ columns, data, onRowClick, loading }) {
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 600 }}>
        <thead>
          <tr style={{ background: 'var(--bg)', borderBottom: '1px solid var(--border)' }}>
            {columns.map(col => (
              <th key={col.key} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.6px', whiteSpace: 'nowrap' }}>
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <tr key={i}>
                {columns.map(col => (
                  <td key={col.key} style={{ padding: '12px 16px' }}>
                    <div className="skeleton" style={{ height: 14, width: '80%', borderRadius: 4 }} />
                  </td>
                ))}
              </tr>
            ))
          ) : data.length === 0 ? (
            <tr><td colSpan={columns.length} style={{ padding: 40, textAlign: 'center', color: 'var(--text-tertiary)', fontSize: 13 }}>No data found</td></tr>
          ) : (
            data.map((row, i) => (
              <tr
                key={row.id || i}
                onClick={() => onRowClick?.(row)}
                style={{ borderBottom: '1px solid var(--border)', cursor: onRowClick ? 'pointer' : 'default', transition: 'background var(--transition)' }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-hover)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                {columns.map(col => (
                  <td key={col.key} style={{ padding: '13px 16px', fontSize: 13, color: 'var(--text-primary)', verticalAlign: 'middle' }}>
                    {col.render ? col.render(row[col.key], row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}

// ─── Page Header ─────────────────────────────
export function PageHeader({ title, subtitle, actions }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
      <div>
        <h1 style={{ fontSize: 19, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.3px' }}>{title}</h1>
        {subtitle && <p style={{ fontSize: 13, color: 'var(--text-tertiary)', marginTop: 2 }}>{subtitle}</p>}
      </div>
      {actions && <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>{actions}</div>}
    </div>
  )
}

// ─── Divider ──────────────────────────────────
export function Divider({ label }) {
  if (!label) return <div style={{ height: 1, background: 'var(--border)', margin: '4px 0' }} />
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
      <span style={{ fontSize: 11, color: 'var(--text-tertiary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.8px', whiteSpace: 'nowrap' }}>{label}</span>
      <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
    </div>
  )
}

// ─── Tooltip ──────────────────────────────────
export function Tooltip({ children, text }) {
  const [show, setShow] = useState(false)
  return (
    <div style={{ position: 'relative', display: 'inline-flex' }}
      onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}>
      {children}
      {show && text && (
        <div style={{
          position: 'absolute', bottom: '100%', left: '50%', transform: 'translateX(-50%)',
          marginBottom: 6, padding: '5px 10px', background: 'var(--text-primary)', color: 'var(--surface)',
          borderRadius: 6, fontSize: 11, fontWeight: 500, whiteSpace: 'nowrap', zIndex: 100,
          boxShadow: 'var(--shadow-md)',
        }}>{text}</div>
      )}
    </div>
  )
}

// ─── Gauge / Semi-circle chart (like Swift Track) ─
export function GaugeChart({ value, max, color = '#2563EB', size = 80 }) {
  const pct = Math.min(1, value / max)
  const r = 28
  const circ = Math.PI * r
  const dash = pct * circ

  return (
    <div style={{ position: 'relative', width: size, height: size / 2 + 8, overflow: 'hidden', flexShrink: 0 }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ position: 'absolute', top: 0, left: 0 }}>
        <path d={`M ${size * 0.1} ${size * 0.5} A ${r * (size / 60)} ${r * (size / 60)} 0 0 1 ${size * 0.9} ${size * 0.5}`}
          fill="none" stroke="var(--border)" strokeWidth={size * 0.07} strokeLinecap="round" />
        <path d={`M ${size * 0.1} ${size * 0.5} A ${r * (size / 60)} ${r * (size / 60)} 0 0 1 ${size * 0.9} ${size * 0.5}`}
          fill="none" stroke={color} strokeWidth={size * 0.07} strokeLinecap="round"
          strokeDasharray={`${dash * (size / 60)} ${circ * (size / 60)}`} />
      </svg>
    </div>
  )
}
