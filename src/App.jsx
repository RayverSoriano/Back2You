import { Navigate, Route, BrowserRouter, Routes } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import { ToastViewport } from './context/ToastContext'
import AppLayout from './components/layout/AppLayout'
import AuthCard from './components/auth/AuthCard'

import Browse from './pages/student/Browse'
import ReportItem from './pages/student/ReportItem'
import MyItems from './pages/student/MyItems'
import ItemDetail from './pages/student/ItemDetail'
import Dashboard from './pages/admin/Dashboard'
import ManagePosts from './pages/admin/ManagePosts'
import ManageClaims from './pages/admin/ManageClaims'
import ReleaseDesk from './pages/admin/ReleaseDesk'
import MatchCenter from './pages/admin/MatchCenter'
import ReturnedItems from './pages/admin/ReturnedItems'

import { LayoutGrid, Search, FilePlus, FolderOpen, Gauge, FileText, ClipboardCheck, PackageCheck, GitMerge, ArchiveRestore } from 'lucide-react'

const studentLinks = [
  { to: '/app/student/browse', label: 'Student portal', icon: LayoutGrid, header: true },
  { to: '/app/student/browse', label: 'Browse', icon: Search },
  { to: '/app/student/report', label: 'Report an item', icon: FilePlus },
  { to: '/app/student/my-items', label: 'My items', icon: FolderOpen },
]

const adminLinks = [
  { to: '/app/admin', label: 'Operations admin', icon: LayoutGrid, header: true },
  { to: '/app/admin', label: 'Dashboard', icon: Gauge },
  { to: '/app/admin/posts', label: 'Manage posts', icon: FileText },
  { to: '/app/admin/claims', label: 'Manage claims', icon: ClipboardCheck },
  { to: '/app/admin/match', label: 'Match center', icon: GitMerge },
  { to: '/app/admin/release', label: 'Release desk', icon: PackageCheck },
  { to: '/app/admin/returned', label: 'Returned items', icon: ArchiveRestore },
]

function RoleGuard({ role }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== role) return <Navigate to={user.role === 'admin' ? '/app/admin' : '/app/student/browse'} replace />
  return <AppLayout brand={role === 'admin' ? 'OPERATIONS' : 'STUDENT PORTAL'} links={role === 'admin' ? adminLinks : studentLinks} />
}

// Single mounted AuthCard shared by /login and /register,
// so navigating between them triggers the slide instead of a page swap.
function AuthLayout() {
  return <AuthCard />
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />

        <Route element={<AuthLayout />}>
          <Route path="/login" element={null} />
          <Route path="/register" element={null} />
        </Route>

        <Route path="/app/student" element={<RoleGuard role="student" />}>
          <Route index element={<Navigate to="browse" replace />} />
          <Route path="browse" element={<Browse />} />
          <Route path="report" element={<ReportItem />} />
          <Route path="my-items" element={<MyItems />} />
          <Route path="item/:id" element={<ItemDetail />} />
        </Route>

        <Route path="/app/admin" element={<RoleGuard role="admin" />}>
          <Route index element={<Dashboard />} />
          <Route path="posts" element={<ManagePosts />} />
          <Route path="claims" element={<ManageClaims />} />
          <Route path="match" element={<MatchCenter />} />
          <Route path="release" element={<ReleaseDesk />} />
          <Route path="returned" element={<ReturnedItems />} />
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
      <ToastViewport />
    </BrowserRouter>
  )
}
