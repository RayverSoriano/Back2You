import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  IdCard,
  GraduationCap,
  Phone,
  UserPlus,
  ShieldCheck,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import Slider from '../common/Slider'

const inputWrap =
  'flex items-center gap-2.5 rounded-xl border border-line bg-white px-3.5 shadow-sm transition focus-within:border-primary-500 focus-within:ring-4 focus-within:ring-primary-100'
const inputBase =
  'w-full bg-transparent py-2.5 text-[14px] text-ink outline-none placeholder:text-[#93A0AD]'
const btnPrimary =
  'flex w-full items-center justify-center gap-2 rounded-xl bg-primary-600 py-3 text-[14px] font-bold text-white shadow-lg shadow-primary-600/25 transition hover:bg-primary-700 active:scale-[0.99]'
const fieldLabel = 'mb-1.5 block text-[12px] font-semibold text-ink'
const errorBox =
  'rounded-xl border border-danger-600/20 bg-danger-50 px-3.5 py-3 text-[13px] font-medium text-danger-600'

const emptyRegister = {
  name: '',
  studentId: '',
  email: '',
  password: '',
  confirm: '',
  course: '',
  contact: '',
}

const registerFields = [
  { key: 'name', label: 'Full name', type: 'text', icon: User, placeholder: 'Jane Dela Cruz', span: 2, autoComplete: 'name' },
  { key: 'studentId', label: 'Student ID', type: 'text', icon: IdCard, placeholder: '2024-00123' },
  { key: 'contact', label: 'Contact number', type: 'tel', icon: Phone, placeholder: '0917 000 0000', autoComplete: 'tel' },
  { key: 'email', label: 'Campus email', type: 'email', icon: Mail, placeholder: 'you@school.edu', span: 2, autoComplete: 'email' },
  { key: 'course', label: 'Course / Program', type: 'text', icon: GraduationCap, placeholder: 'BS Computer Science', span: 2 },
]

function Logo({ light = false, size = 'md' }) {
  const dims = size === 'lg' ? 'h-12 w-12' : 'h-9 w-9'
  const img = size === 'lg' ? 'h-10 w-10' : 'h-7 w-7'
  return (
    <span className="flex items-center gap-2.5">
      <span className={`flex ${dims} items-center justify-center rounded-xl ${light ? 'bg-white' : 'bg-navy-900'} shadow-lg`}>
        <img src="/logo-mark.png" alt="" className={`${img} object-contain`} />
      </span>
      <span className={`text-lg font-bold tracking-tight ${light ? 'text-white' : 'text-ink'}`}>
        Back<span className={light ? 'text-amber-400' : 'text-primary-600'}>2You</span>
      </span>
    </span>
  )
}

function SecurityNote({ light = false }) {
  return (
    <div className={`flex items-center justify-center gap-2 text-[11px] ${light ? 'text-white/55' : 'text-muted'}`}>
      <ShieldCheck size={14} className={light ? 'text-amber-400' : 'text-primary-600'} />
      <span>Protected campus access</span>
    </div>
  )
}

export default function AuthCard() {
  const { login, register } = useAuth()
  const { push } = useToast()
  const navigate = useNavigate()
  const location = useLocation()

  const side = location.pathname === '/register' ? 'right' : 'left'
  const setSide = (next) => navigate(next === 'right' ? '/register' : '/login')

  const [signin, setSignin] = useState({ email: '', password: '' })
  const [reg, setReg] = useState(emptyRegister)
  const [signinError, setSigninError] = useState('')
  const [regError, setRegError] = useState('')
  const [showSigninPw, setShowSigninPw] = useState(false)
  const [showRegPw, setShowRegPw] = useState(false)

  function submitSignin(e) {
    e.preventDefault()
    const res = login(signin.email, signin.password)
    if (!res.ok) return setSigninError(res.error)
    push('Signed in successfully.', 'success')
    navigate(res.user?.role === 'admin' ? '/app/admin' : '/app/student/browse', { replace: true })
  }

  function submitRegister(e) {
    e.preventDefault()
    if (reg.password !== reg.confirm) return setRegError('Passwords do not match.')
    const res = register(reg)
    if (!res.ok) return setRegError(res.error)
    push('Account created. Welcome to Back2You!', 'success')
    navigate('/app/student/browse', { replace: true })
  }

  return (
    <div className="relative flex min-h-svh items-center justify-center overflow-hidden bg-canvas px-4 py-10">
      <div className="pointer-events-none absolute -left-32 -top-32 h-80 w-80 rounded-full bg-primary-200/50 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-32 h-96 w-96 rounded-full bg-primary-100/70 blur-3xl" />
      <Slider
        className="sp-auth"
        side={side}
        onSideChange={setSide}
        left={() => (
          <div className="span-inner">
            <div className="mb-5">
              <Logo />
            </div>
            <div className="mb-6">
              <p className="mb-2 text-[10px] font-bold tracking-[0.22em] text-primary-600 uppercase">Student sign in</p>
              <h1 className="text-[28px] font-extrabold leading-tight tracking-tight text-ink">Welcome back</h1>
              <p className="mt-1.5 text-[13px] text-muted">Sign in with your campus account to continue.</p>
            </div>

            <form onSubmit={submitSignin} className="space-y-4">
              {signinError && <div className={errorBox}>{signinError}</div>}

              <label className="block">
                <span className={fieldLabel}>Email</span>
                <div className={inputWrap}>
                  <Mail size={17} className="shrink-0 text-muted" />
                  <input
                    type="email"
                    value={signin.email}
                    onChange={(e) => { setSignin((s) => ({ ...s, email: e.target.value })); setSigninError('') }}
                    placeholder="you@school.edu"
                    autoComplete="email"
                    className={inputBase}
                    required
                  />
                </div>
              </label>

              <label className="block">
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-[12px] font-semibold text-ink">Password</span>
                  <button
                    type="button"
                    onClick={() => setShowSigninPw((s) => !s)}
                    className="flex items-center gap-1 text-[12px] font-semibold text-primary-600 hover:text-primary-700"
                  >
                    {showSigninPw ? <EyeOff size={13} /> : <Eye size={13} />}
                    {showSigninPw ? 'Hide' : 'Show'}
                  </button>
                </div>
                <div className={inputWrap}>
                  <Lock size={17} className="shrink-0 text-muted" />
                  <input
                    type={showSigninPw ? 'text' : 'password'}
                    value={signin.password}
                    onChange={(e) => { setSignin((s) => ({ ...s, password: e.target.value })); setSigninError('') }}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    className={inputBase}
                    required
                  />
                </div>
              </label>

              <button type="submit" className={`${btnPrimary} relative mt-1`}>
                <span>Sign in</span>
              </button>

              <button
                type="button"
                onClick={() => setSide('right')}
                className="sp-toggle-mobile w-full text-center text-[13px] font-semibold text-primary-600"
              >
                New here? Create a student account
              </button>
            </form>

            <div className="mt-5 rounded-2xl border border-line bg-[#fafbff] px-4 py-3.5">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-bold tracking-[0.16em] text-muted uppercase">Try a demo account</p>
                <span className="rounded-full bg-primary-50 px-2 py-1 text-[9px] font-bold text-primary-700">AUTO-FILL</span>
              </div>
              <div className="mt-2.5 grid grid-cols-1 gap-2 text-[11.5px] text-muted min-[420px]:grid-cols-2">
                <button
                  type="button"
                  onClick={() => { setSignin({ email: 'a.morgan@northbridge.edu', password: 'student123' }); setSigninError('') }}
                  className="min-w-0 rounded-xl border border-line bg-white px-3 py-2.5 text-left transition hover:-translate-y-0.5 hover:border-primary-300 hover:shadow-sm"
                >
                  <span className="block text-[10px] font-bold tracking-wide text-primary-600 uppercase">Student</span>
                  <span className="mt-0.5 block truncate text-[10.5px]">a.morgan@northbridge.edu</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setSignin({ email: 'maya.ortiz@campus.edu', password: 'admin123' }); setSigninError('') }}
                  className="min-w-0 rounded-xl border border-line bg-white px-3 py-2.5 text-left transition hover:-translate-y-0.5 hover:border-primary-300 hover:shadow-sm"
                >
                  <span className="block text-[10px] font-bold tracking-wide text-navy-700 uppercase">Admin</span>
                  <span className="mt-0.5 block truncate text-[10.5px]">maya.ortiz@campus.edu</span>
                </button>
              </div>
            </div>
            <div className="mt-4"><SecurityNote /></div>
          </div>
        )}
        right={() => (
          <div className="span-inner">
            <div className="mb-5">
              <Logo />
            </div>
            <h1 className="text-[24px] font-bold tracking-tight text-ink">Create account</h1>
            <p className="mt-1 text-[13px] text-muted">Join Back2You to report and track lost items.</p>

            <form onSubmit={submitRegister} className="mt-6 space-y-3.5">
              {regError && <div className={errorBox}>{regError}</div>}

              <div className="grid grid-cols-2 gap-3.5">
                {registerFields.map(({ key, label, type, icon: Icon, placeholder, span, autoComplete }) => (
                  <label key={key} className={`block ${span === 2 ? 'col-span-2' : 'col-span-2 sm:col-span-1'}`}>
                    <span className={fieldLabel}>{label}</span>
                    <div className={inputWrap}>
                      <Icon size={16} className="shrink-0 text-muted" />
                      <input
                        type={type}
                        value={reg[key]}
                        onChange={(e) => { setReg((r) => ({ ...r, [key]: e.target.value })); setRegError('') }}
                        placeholder={placeholder}
                        autoComplete={autoComplete}
                        className={inputBase}
                        required
                      />
                    </div>
                  </label>
                ))}

                <label className="col-span-2 block">
                  <span className={fieldLabel}>Password</span>
                  <div className={inputWrap}>
                    <Lock size={16} className="shrink-0 text-muted" />
                    <input
                      type={showRegPw ? 'text' : 'password'}
                      value={reg.password}
                      onChange={(e) => { setReg((r) => ({ ...r, password: e.target.value })); setRegError('') }}
                      placeholder="Create a password"
                      autoComplete="new-password"
                      className={inputBase}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegPw((s) => !s)}
                      className="shrink-0 text-muted hover:text-ink"
                      aria-label={showRegPw ? 'Hide password' : 'Show password'}
                    >
                      {showRegPw ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </label>

                <label className="col-span-2 block">
                  <span className={fieldLabel}>Confirm password</span>
                  <div className={inputWrap}>
                    <Lock size={16} className="shrink-0 text-muted" />
                    <input
                      type={showRegPw ? 'text' : 'password'}
                      value={reg.confirm}
                      onChange={(e) => { setReg((r) => ({ ...r, confirm: e.target.value })); setRegError('') }}
                      placeholder="Re-enter your password"
                      autoComplete="new-password"
                      className={inputBase}
                      required
                    />
                  </div>
                </label>
              </div>

              <button type="submit" className={btnPrimary}>
                <UserPlus size={16} /> Create account
              </button>

              <button
                type="button"
                onClick={() => setSide('left')}
                className="sp-toggle-mobile w-full text-center text-[13px] font-semibold text-primary-600"
              >
                Already have an account? Sign in
              </button>
            </form>
          </div>
        )}
        renderOverlay={({ side: s, setSide: go }) =>
          s === 'left' ? (
            <div className="sp-overlay-panel sp-overlay-right">
              <Logo light size="lg" />
              <h2 className="mt-6 text-[25px] font-extrabold text-white">Hello, friend!</h2>
              <p className="mt-3 max-w-[17rem] text-[13px] leading-relaxed text-white/70">
                Enter your personal details and start getting your lost belongings back.
              </p>
              <button
                type="button"
                onClick={() => go('right')}
                className="mt-7 rounded-full border border-white/70 px-9 py-2.5 text-[13px] font-bold text-white transition hover:bg-white/10"
              >
                Create account
              </button>
            </div>
          ) : (
            <div className="sp-overlay-panel sp-overlay-left">
              <Logo light size="lg" />
              <h2 className="mt-6 text-[25px] font-extrabold text-white">Welcome back!</h2>
              <p className="mt-3 max-w-[17rem] text-[13px] leading-relaxed text-white/70">
                Already have a campus account? Sign in to report, track, and claim lost items.
              </p>
              <button
                type="button"
                onClick={() => go('left')}
                className="mt-9 rounded-full border border-white/70 px-9 py-2.5 text-[13px] font-bold text-white transition hover:bg-white/10"
              >
                Sign in
              </button>
            </div>
          )
        }
      />
    </div>
  )
}
