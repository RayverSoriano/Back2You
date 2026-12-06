import { Link } from 'react-router-dom'
import { ShieldCheck, Zap, Search, BadgeCheck } from 'lucide-react'

const highlights = [
  { icon: Zap, title: 'Report in seconds', body: 'Snap a photo and broadcast to the whole campus instantly.' },
  { icon: Search, title: 'Smart matching', body: 'Found items surface for the owners who are looking for them.' },
  { icon: ShieldCheck, title: 'Verified releases', body: 'Every claim is checked so items reach the right hands.' },
]

function Brand() {
  return (
    <Link to="/" className="flex items-center gap-2.5">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-lg shadow-black/20">
        <img src="/logo-mark.png" alt="" className="h-8 w-8 object-contain" />
      </span>
      <span className="text-lg font-bold tracking-tight text-white">
        Back<span className="text-amber-400">2You</span>
      </span>
    </Link>
  )
}

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="flex min-h-svh bg-canvas">
      {/* Brand panel */}
      <aside className="relative hidden w-[46%] shrink-0 overflow-hidden bg-navy-900 lg:flex lg:flex-col">
        <div className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-primary-500/30 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 -right-16 h-96 w-96 rounded-full bg-primary-600/20 blur-3xl" />
        <div className="pointer-events-none absolute top-1/3 right-10 h-40 w-40 rounded-full bg-amber-400/10 blur-2xl" />

        <div className="relative flex flex-1 flex-col p-10 xl:p-14">
          <Brand />

          <div className="mt-auto">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-semibold tracking-wide text-white/80">
              <BadgeCheck size={13} className="text-amber-400" /> CAMPUS LOST &amp; FOUND
            </span>
            <h2 className="mt-5 max-w-md text-3xl font-extrabold leading-tight tracking-tight text-white xl:text-[34px]">
              Lost something on campus? We&apos;ll link it back.
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-white/60">
              A single place for students and campus staff to report, match, and
              safely return lost belongings.
            </p>

            <ul className="mt-9 space-y-5">
              {highlights.map(({ icon: Icon, title: t, body }) => (
                <li key={t} className="flex items-start gap-3.5">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-amber-400">
                    <Icon size={17} />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-white">{t}</p>
                    <p className="mt-0.5 text-[13px] leading-relaxed text-white/55">{body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <p className="mt-12 text-[11px] text-white/35">
            © {new Date().getFullYear()} Back2You · School of Computing
          </p>
        </div>
      </aside>

      {/* Form panel */}
      <main className="flex flex-1 flex-col overflow-y-auto">
        <div className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8">
          <div className="w-full max-w-md">
            {/* Full logo for mobile */}
            <div className="mb-8 lg:hidden">
              <img src="/logo-full.png" alt="Back2You — Lost Items, Back to You." className="h-14 w-auto object-contain" />
            </div>

            <h1 className="text-[28px] font-bold leading-tight tracking-tight text-ink">{title}</h1>
            <p className="mt-2 text-[14px] text-muted">{subtitle}</p>

            <div className="mt-8">{children}</div>

            {footer && <div className="mt-6">{footer}</div>}
          </div>
        </div>
      </main>
    </div>
  )
}
