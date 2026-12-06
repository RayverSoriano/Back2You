import { Link } from 'react-router-dom'
import {
  ShieldCheck,
  PlusCircle,
  Megaphone,
  User as UserIcon,
  PhoneCall,
} from 'lucide-react'
import Navbar from '../components/common/Navbar'

export default function Home() {
  return (
    <div className="min-h-svh bg-gradient-to-b from-primary-50 via-white to-primary-50">
      <Navbar />
      <main className="mx-auto flex max-w-6xl flex-col items-center px-4 pt-14 pb-20 text-center">
        <img
          src="/logo-full.png"
          alt="Back2You — Lost Items, Back to You."
          className="h-40 w-auto object-contain"
        />
        <h1 className="mt-5 max-w-2xl text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
          Lost something?{' '}
          <span className="text-primary-600">We&apos;ll link it back.</span>
        </h1>
        <p className="mt-4 max-w-xl text-base text-slate-600">
          Report lost or found items, snap a photo, and broadcast it to everyone on campus.
          Admins verify claims, record releases, and keep dishonest claimants in check.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/register"
            className="flex items-center gap-2 rounded-xl bg-primary-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-primary-200 hover:bg-primary-700"
          >
            <UserIcon size={16} /> Create account
          </Link>
          <Link
            to="/login"
            className="flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
          >
            Sign in
          </Link>
        </div>

        <div className="mt-16 grid w-full max-w-4xl grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            {
              icon: PlusCircle,
              title: 'Report in seconds',
              body: 'Upload a photo, describe the item, and it is live for the whole campus in one tap.',
            },
            {
              icon: Megaphone,
              title: 'Instant broadcast',
              body: 'Found items appear to every student right away, so the owner can claim it immediately.',
            },
            {
              icon: ShieldCheck,
              title: 'Flagged & traced',
              body: 'Every release is recorded. False claimants get blacklisted with a reason.',
            },
          ].map(({ icon: Icon, title, body }) => (
            <div
              key={title}
              className="rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm"
            >
              <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-primary-100 text-primary-600">
                <Icon size={20} />
              </span>
              <h3 className="text-sm font-bold text-slate-900">{title}</h3>
              <p className="mt-1.5 text-sm text-slate-600">{body}</p>
            </div>
          ))}
        </div>

        <p className="mt-10 flex items-center gap-2 text-xs text-slate-400">
          <PhoneCall size={13} /> Back2You Â· Main Office, School of Computing
        </p>
      </main>
    </div>
  )
}
