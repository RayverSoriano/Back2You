import { Navigate, Route, BrowserRouter, Routes } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import { ToastViewport } from './context/ToastContext'
import AppLayout from './components/layout/AppLayout'
import AuthCard from './components/auth/AuthCard'

import Home from './pages/student/Home'
import Browse from './pages/student/Browse'
import ReportItem from './pages/student/ReportItem'
import MyItems from './pages/student/MyItems'
import Notifications from './pages/student/Notifications'
import Help from './pages/student/Help'
import ItemDetail from './pages/student/ItemDetail'
import Dashboard from './pages/admin/Dashboard'
import ManageUsers from './pages/admin/ManageUsers'
import ManageItems from './pages/admin/ManageItems'
import ManageClaims from './pages/admin/ManageClaims'
import ReleaseDesk from './pages/admin/ReleaseDesk'
import MatchCenter from './pages/admin/MatchCenter'
import ReturnedItems from './pages/admin/ReturnedItems'
import Analytics from './pages/admin/Analytics'
import SupportReports from './pages/admin/SupportReports'
import AdminSettings from './pages/admin/Settings'

import {
  ArchiveRestore,
  BarChart3,
  Bell,
  ClipboardCheck,
  FilePlus,
  FolderOpen,
  Gauge,
  GitMerge,
  HelpCircle,
  House,
  LifeBuoy,
  Package,
  PackageCheck,
  Search,
  Settings as SettingsIcon,
  Users,
} from 'lucide-react'

const studentLinks = [
  { to: '/app/student', label: 'Home', icon: House, end: true },
  { to: '/app/student/browse', label: 'Browse Items', icon: Search },
  { to: '/app/student/report', label: 'Report an Item', icon: FilePlus },
  { to: '/app/student/my-items', label: 'My Items', icon: FolderOpen },
  { to: '/app/student/notifications', label: 'Notifications', icon: Bell, badge: 'notifications' },
  { to: '/app/student/help', label: 'Help & Support', icon: HelpCircle },
]

const adminLinks = [
  { to: '/app/admin', label: 'Dashboard', icon: Gauge, end: true },
  { to: '/app/admin/users', label: 'Manage Users', icon: Users },
  { to: '/app/admin/items', label: 'Manage Items', icon: Package },
  { to: '/app/admin/claims', label: 'Manage Claims', icon: ClipboardCheck },
  { to: '/app/admin/match', label: 'Match Center', icon: GitMerge },
  { to: '/app/admin/release', label: 'Release Desk', icon: PackageCheck },
  { to: '/app/admin/returned', label: 'Returned Items', icon: ArchiveRestore },
  { to: '/app/admin/support', label: 'Support Reports', icon: LifeBuoy, badge: 'support' },
  { to: '/app/admin/analytics', label: 'Reports & Analytics', icon: BarChart3 },
  { to: '/app/admin/settings', label: 'Settings', icon: SettingsIcon },
]

function RoleGuard({ role }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== role) {
    return <Navigate to={user.role === 'admin' ? '/app/admin' : '/app/student'} replace />
  }
  return (
    <AppLayout
      brand={role === 'admin' ? 'Admin Portal' : 'Student Portal'}
      variant={role === 'admin' ? 'plain' : 'light'}
      links={role === 'admin' ? adminLinks : studentLinks}
    />
  )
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
          <Route index element={<Home />} />
          <Route path="browse" element={<Browse />} />
          <Route path="report" element={<ReportItem />} />
          <Route path="my-items" element={<MyItems />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="help" element={<Help />} />
          <Route path="item/:id" element={<ItemDetail />} />
        </Route>

        <Route path="/app/admin" element={<RoleGuard role="admin" />}>
          <Route index element={<Dashboard />} />
          <Route path="users" element={<ManageUsers />} />
          <Route path="items" element={<ManageItems />} />
          <Route path="posts" element={<Navigate to="/app/admin/items" replace />} />
          <Route path="claims" element={<ManageClaims />} />
          <Route path="match" element={<MatchCenter />} />
          <Route path="release" element={<ReleaseDesk />} />
          <Route path="returned" element={<ReturnedItems />} />
          <Route path="support" element={<SupportReports />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
      <ToastViewport />
    </BrowserRouter>
  )
}
