import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Mail, Lock, User, Eye, EyeOff, ArrowRight } from 'lucide-react'
import { auth } from '@/lib/supabase'
import { useAppStore, DEMO_BUSINESS } from '@/store'
import { Button, Input, Divider } from '@/components/ui'

function AuthLayout({ children, title, subtitle }) {
  return (
    <div style={{
      minHeight: '100vh', background: 'var(--bg)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
    }}>
      <div style={{ width: '100%', maxWidth: 420 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ width: 52, height: 52, borderRadius: 14, background: 'var(--blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px', boxShadow: '0 8px 24px rgba(37,99,235,0.25)' }}>
            <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
              <rect x="1" y="7" width="10" height="12" rx="2" fill="white" opacity="0.9" />
              <rect x="15" y="1" width="10" height="11" rx="2" fill="white" />
              <rect x="15" y="15" width="10" height="10" rx="2" fill="white" opacity="0.7" />
            </svg>
          </div>
          <h1 style={{ fontSize: 22, fontWeight: 900, color: 'var(--text-primary)', letterSpacing: '-0.5px', marginBottom: 6 }}>VEE</h1>
          <h2 style={{ fontSize: 17, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>{title}</h2>
          <p style={{ fontSize: 13, color: 'var(--text-tertiary)' }}>{subtitle}</p>
        </div>

        <div style={{
          background: 'var(--surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border)',
          boxShadow: 'var(--shadow-md)', padding: 28,
        }}>
          {children}
        </div>

        <p style={{ textAlign: 'center', fontSize: 11, color: 'var(--text-tertiary)', marginTop: 20 }}>
          Secure · Private · Your data stays yours
        </p>
      </div>
    </div>
  )
}

export function LoginPage() {
  const navigate = useNavigate()
  const { setUser, setProfile, setBusiness, initTheme } = useAppStore()
  const [email, setEmail] = useState('demo@vee.app')
  const [password, setPassword] = useState('password123')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLogin = async () => {
    if (!email || !password) { setError('Please fill in all fields'); return }
    setLoading(true); setError('')

    // Try Supabase auth
    const { data, error: authError } = await auth.signIn(email, password)

    if (authError) {
      // Fallback demo mode
      if (password.length >= 6) {
        const demoProfile = { id: 'demo', full_name: 'Demo Admin', email, role: 'owner', business_id: 'demo' }
        setUser({ id: 'demo', email })
        setProfile(demoProfile)
        setBusiness(DEMO_BUSINESS)
        initTheme()
        navigate('/dashboard')
      } else {
        setError('Invalid credentials. For demo, use any email + 6+ char password.')
      }
      setLoading(false)
      return
    }

    setUser(data.user)
    // Load profile
    const { data: profile } = await import('@/lib/supabase').then(m => m.db.getProfile(data.user.id))
    if (profile) {
      setProfile(profile)
      setBusiness(profile.businesses)
      initTheme()
      if (!profile.businesses?.onboarding_complete) {
        navigate('/onboarding')
      } else {
        navigate('/dashboard')
      }
    }
    setLoading(false)
  }

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to your VEE workspace">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <Input label="Email address" value={email} onChange={e => setEmail(e.target.value)} type="email" placeholder="you@company.com" icon={Mail} />
        <div>
          <Input label="Password" value={password} onChange={e => setPassword(e.target.value)} type={showPass ? 'text' : 'password'} placeholder="Your password" icon={Lock} />
          <button onClick={() => setShowPass(!showPass)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 11, color: 'var(--blue)', marginTop: 6, fontFamily: 'var(--font)' }}>
            {showPass ? 'Hide' : 'Show'} password
          </button>
        </div>

        {error && (
          <div style={{ padding: '10px 12px', background: 'var(--danger-light)', border: '1px solid rgba(220,38,38,0.15)', borderRadius: 'var(--radius-md)', fontSize: 12, color: 'var(--danger)', fontWeight: 500 }}>
            {error}
          </div>
        )}

        <Button variant="primary" size="lg" onClick={handleLogin} loading={loading} fullWidth>
          Sign In <ArrowRight size={15} />
        </Button>

        <Divider label="or" />

        <div style={{ padding: '10px 14px', background: 'var(--blue-light)', border: '1px solid var(--blue-mid)', borderRadius: 'var(--radius-md)', fontSize: 12, color: 'var(--text-secondary)' }}>
          <strong style={{ color: 'var(--blue)' }}>Demo mode:</strong> Use any email + any password (6+ chars) to explore VEE without Supabase.
        </div>

        <div style={{ textAlign: 'center', fontSize: 13, color: 'var(--text-tertiary)' }}>
          Don't have an account?{' '}
          <Link to="/register" style={{ color: 'var(--blue)', fontWeight: 700, textDecoration: 'none' }}>Create one</Link>
        </div>
      </div>
    </AuthLayout>
  )
}

export function RegisterPage() {
  const navigate = useNavigate()
  const { setUser, setProfile } = useAppStore()
  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirmPass: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const f = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const handleRegister = async () => {
    if (!form.fullName || !form.email || !form.password) { setError('All fields required'); return }
    if (form.password !== form.confirmPass) { setError('Passwords do not match'); return }
    if (form.password.length < 6) { setError('Password must be at least 6 characters'); return }

    setLoading(true); setError('')
    const { data, error: authError } = await auth.signUp(form.email, form.password, { full_name: form.fullName })

    if (authError) {
      // Demo fallback
      const demoProfile = { id: 'demo', full_name: form.fullName, email: form.email, role: 'owner' }
      setUser({ id: 'demo', email: form.email })
      setProfile(demoProfile)
      navigate('/onboarding')
      setLoading(false)
      return
    }

    setUser(data.user)
    navigate('/onboarding')
    setLoading(false)
  }

  return (
    <AuthLayout title="Create your account" subtitle="Set up VEE for your business">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <Input label="Full name" value={form.fullName} onChange={e => f('fullName', e.target.value)} placeholder="Your name" icon={User} />
        <Input label="Work email" value={form.email} onChange={e => f('email', e.target.value)} type="email" placeholder="you@company.com" icon={Mail} />
        <Input label="Password" value={form.password} onChange={e => f('password', e.target.value)} type="password" placeholder="6+ characters" icon={Lock} />
        <Input label="Confirm password" value={form.confirmPass} onChange={e => f('confirmPass', e.target.value)} type="password" placeholder="Repeat password" icon={Lock} />

        {error && (
          <div style={{ padding: '10px 12px', background: 'var(--danger-light)', border: '1px solid rgba(220,38,38,0.15)', borderRadius: 'var(--radius-md)', fontSize: 12, color: 'var(--danger)' }}>
            {error}
          </div>
        )}

        <Button variant="primary" size="lg" onClick={handleRegister} loading={loading} fullWidth>
          Create Account <ArrowRight size={15} />
        </Button>

        <div style={{ textAlign: 'center', fontSize: 13, color: 'var(--text-tertiary)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--blue)', fontWeight: 700, textDecoration: 'none' }}>Sign in</Link>
        </div>
      </div>
    </AuthLayout>
  )
}
