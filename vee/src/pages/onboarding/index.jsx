import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, ArrowRight, ArrowLeft, Building, Tag, Package, Users } from 'lucide-react'
import { useAppStore, DEMO_BUSINESS } from '@/store'
import { db } from '@/lib/supabase'
import { Button, Input, Select, Card, Toggle } from '@/components/ui'

const BUSINESS_TYPES = [
  { value: 'retail', label: 'Retail Store' },
  { value: 'pharmacy', label: 'Pharmacy' },
  { value: 'restaurant', label: 'Restaurant / Food' },
  { value: 'warehouse', label: 'Warehouse / Logistics' },
  { value: 'manufacturing', label: 'Manufacturing' },
  { value: 'healthcare', label: 'Healthcare / Clinic' },
  { value: 'ecommerce', label: 'E-Commerce' },
  { value: 'other', label: 'Other' },
]

const CURRENCIES = [
  { value: 'USD', label: 'USD — US Dollar' },
  { value: 'EUR', label: 'EUR — Euro' },
  { value: 'GBP', label: 'GBP — British Pound' },
  { value: 'NGN', label: 'NGN — Nigerian Naira' },
  { value: 'GHS', label: 'GHS — Ghanaian Cedi' },
  { value: 'KES', label: 'KES — Kenyan Shilling' },
  { value: 'ZAR', label: 'ZAR — South African Rand' },
  { value: 'INR', label: 'INR — Indian Rupee' },
]

const MODULES = [
  { key: 'inventory', label: 'Inventory Management', desc: 'Track products, stock levels, reorder alerts', default: true },
  { key: 'transactions', label: 'Sales & Transactions', desc: 'Record sales, purchases, returns', default: true },
  { key: 'suppliers', label: 'Supplier Management', desc: 'Manage vendors and purchase orders', default: true },
  { key: 'analytics', label: 'Analytics & Reports', desc: 'Charts, insights, performance metrics', default: true },
  { key: 'ai', label: 'AI Assistant', desc: 'Gemini-powered inventory intelligence', default: true },
  { key: 'team', label: 'Team Management', desc: 'Staff roles, access control', default: false },
]

const DASHBOARD_METRICS = [
  { key: 'revenue', label: 'Revenue Widget', desc: 'Show monthly revenue card' },
  { key: 'expenses', label: 'Expenses Widget', desc: 'Show cost tracking card' },
  { key: 'stock_alerts', label: 'Stock Alerts', desc: 'Critical and low stock alerts' },
  { key: 'transactions', label: 'Recent Transactions', desc: 'Latest sales activity' },
  { key: 'charts', label: 'Charts & Trends', desc: 'Monthly revenue and order charts' },
  { key: 'ai_insights', label: 'AI Insights', desc: 'Automated business recommendations' },
]

const STEPS = [
  { title: 'Business Info', icon: Building, desc: 'Tell us about your business' },
  { title: 'Modules', icon: Tag, desc: 'Choose what features you need' },
  { title: 'Dashboard', icon: Package, desc: 'Customize your dashboard' },
  { title: 'Ready!', icon: Check, desc: "You're all set" },
]

export default function Onboarding() {
  const navigate = useNavigate()
  const { user, profile, setBusiness, setProfile } = useAppStore()
  const [step, setStep] = useState(0)
  const [loading, setLoading] = useState(false)

  const [bizForm, setBizForm] = useState({ name: '', type: 'retail', currency: 'USD', timezone: 'UTC' })
  const [modules, setModules] = useState(Object.fromEntries(MODULES.map(m => [m.key, m.default])))
  const [metrics, setMetrics] = useState(Object.fromEntries(DASHBOARD_METRICS.map(m => [m.key, true])))

  const bf = (k, v) => setBizForm(p => ({ ...p, [k]: v }))

  const handleFinish = async () => {
    setLoading(true)
    try {
      // Try Supabase
      if (user?.id !== 'demo') {
        const { data: biz } = await db.createBusiness({ ...bizForm, onboarding_complete: true, custom_fields: { modules, metrics } })
        if (biz) {
          await db.linkUserToBusiness(user.id, biz.id, 'owner')
          setBusiness(biz)
        }
      } else {
        setBusiness({ ...DEMO_BUSINESS, name: bizForm.name || 'Demo Business', type: bizForm.type, currency: bizForm.currency, custom_fields: { modules, metrics }, onboarding_complete: true })
      }
    } catch (e) {
      setBusiness({ ...DEMO_BUSINESS, name: bizForm.name || 'My Business', type: bizForm.type, currency: bizForm.currency })
    }
    navigate('/dashboard')
    setLoading(false)
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div style={{ width: '100%', maxWidth: 640 }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
              <rect x="1" y="6" width="8" height="10" rx="1.5" fill="white" opacity="0.9" />
              <rect x="13" y="1" width="8" height="9" rx="1.5" fill="white" />
              <rect x="13" y="12" width="8" height="9" rx="1.5" fill="white" opacity="0.7" />
            </svg>
          </div>
          <h1 style={{ fontSize: 20, fontWeight: 900, color: 'var(--text-primary)', marginBottom: 4 }}>Set up your VEE workspace</h1>
          <p style={{ fontSize: 13, color: 'var(--text-tertiary)' }}>This takes less than 2 minutes</p>
        </div>

        {/* Step indicators */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0, marginBottom: 28 }}>
          {STEPS.map((s, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                <div style={{
                  width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: i < step ? 'var(--blue)' : i === step ? 'var(--blue)' : 'var(--border)',
                  border: `2px solid ${i <= step ? 'var(--blue)' : 'var(--border)'}`,
                  transition: 'all var(--transition)',
                }}>
                  {i < step ? <Check size={14} color="white" /> : <s.icon size={13} color={i === step ? 'white' : 'var(--text-tertiary)'} />}
                </div>
                <span style={{ fontSize: 10, color: i === step ? 'var(--blue)' : 'var(--text-tertiary)', fontWeight: i === step ? 700 : 500, whiteSpace: 'nowrap' }}>{s.title}</span>
              </div>
              {i < STEPS.length - 1 && (
                <div style={{ width: 60, height: 2, background: i < step ? 'var(--blue)' : 'var(--border)', margin: '0 4px', marginBottom: 20, transition: 'background var(--transition)' }} />
              )}
            </div>
          ))}
        </div>

        {/* Step content */}
        <Card style={{ animation: 'fadeIn 0.2s ease' }}>
          <div style={{ marginBottom: 20 }}>
            <h2 style={{ fontSize: 16, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 4 }}>{STEPS[step].title}</h2>
            <p style={{ fontSize: 13, color: 'var(--text-tertiary)' }}>{STEPS[step].desc}</p>
          </div>

          {step === 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Input label="Business Name *" value={bizForm.name} onChange={e => bf('name', e.target.value)} placeholder="e.g. Acme Supplies Ltd" />
              <Select label="Business Type" value={bizForm.type} onChange={e => bf('type', e.target.value)} options={BUSINESS_TYPES} />
              <Select label="Currency" value={bizForm.currency} onChange={e => bf('currency', e.target.value)} options={CURRENCIES} />
              <Input label="Timezone" value={bizForm.timezone} onChange={e => bf('timezone', e.target.value)} placeholder="e.g. UTC+1, America/New_York" />

              <div style={{ padding: 12, background: 'var(--bg)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', fontSize: 12, color: 'var(--text-tertiary)' }}>
                <strong style={{ color: 'var(--text-secondary)' }}>Good news:</strong> VEE is fully customizable. You can change all settings later.
              </div>
            </div>
          )}

          {step === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {MODULES.map(m => (
                <div key={m.key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', background: modules[m.key] ? 'var(--blue-light)' : 'var(--bg)', border: `1px solid ${modules[m.key] ? 'var(--blue-mid)' : 'var(--border)'}`, borderRadius: 'var(--radius-md)', transition: 'all var(--transition)' }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>{m.label}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-tertiary)', marginTop: 2 }}>{m.desc}</div>
                  </div>
                  <Toggle checked={modules[m.key]} onChange={v => setModules(p => ({ ...p, [m.key]: v }))} />
                </div>
              ))}
            </div>
          )}

          {step === 2 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <p style={{ fontSize: 12, color: 'var(--text-tertiary)', marginBottom: 6 }}>Choose which widgets appear on your main dashboard:</p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                {DASHBOARD_METRICS.map(m => (
                  <div key={m.key} onClick={() => setMetrics(p => ({ ...p, [m.key]: !p[m.key] }))}
                    style={{ padding: '12px 14px', background: metrics[m.key] ? 'var(--blue-light)' : 'var(--bg)', border: `1px solid ${metrics[m.key] ? 'var(--blue-mid)' : 'var(--border)'}`, borderRadius: 'var(--radius-md)', cursor: 'pointer', transition: 'all var(--transition)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>{m.label}</div>
                      {metrics[m.key] && <Check size={13} style={{ color: 'var(--blue)', flexShrink: 0 }} />}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-tertiary)', marginTop: 2 }}>{m.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--success-light)', border: '2px solid var(--success)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                <Check size={28} style={{ color: 'var(--success)' }} />
              </div>
              <h3 style={{ fontSize: 18, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 8 }}>
                {bizForm.name || 'Your workspace'} is ready!
              </h3>
              <p style={{ fontSize: 13, color: 'var(--text-tertiary)', marginBottom: 16 }}>
                VEE is configured for your <strong>{BUSINESS_TYPES.find(t => t.value === bizForm.type)?.label || 'business'}</strong>.
                Let's go to your dashboard.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxWidth: 240, margin: '0 auto', fontSize: 13, color: 'var(--text-secondary)' }}>
                {Object.entries(modules).filter(([, v]) => v).map(([k]) => (
                  <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Check size={12} style={{ color: 'var(--success)', flexShrink: 0 }} />
                    <span>{MODULES.find(m => m.key === k)?.label}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>

        {/* Navigation */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16 }}>
          <Button variant="secondary" size="sm" icon={ArrowLeft} onClick={() => setStep(s => Math.max(0, s - 1))} disabled={step === 0}>Back</Button>
          {step < STEPS.length - 1 ? (
            <Button variant="primary" onClick={() => setStep(s => s + 1)} disabled={step === 0 && !bizForm.name}>
              Continue <ArrowRight size={14} />
            </Button>
          ) : (
            <Button variant="primary" onClick={handleFinish} loading={loading}>
              Go to Dashboard <ArrowRight size={14} />
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
