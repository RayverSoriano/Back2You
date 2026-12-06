import { createContext, useContext, useMemo } from 'react'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { seedUsers } from '../data/seedData'
import { notifyBrowser } from '../utils/helpers'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [users, setUsers] = useLocalStorage('Back2You_users', seedUsers)
  const [session, setSession] = useLocalStorage('Back2You_session', null)

  const user = useMemo(
    () => (session ? users.find((u) => u.id === session.id) || null : null),
    [users, session],
  )

  function login(email, password) {
    const match = users.find(
      (u) =>
        u.email.toLowerCase() === String(email).trim().toLowerCase() &&
        u.password === password,
    )
    if (!match) return { ok: false, error: 'Invalid email or password.' }
    setSession({ id: match.id })
    notifyBrowser('Welcome to Back2You', `Signed in as ${match.name}`)
    return { ok: true, user: match }
  }

  function register(data) {
    const email = String(data.email || '').trim().toLowerCase()
    if (!email || !data.password) return { ok: false, error: 'Please fill in all fields.' }
    if (users.some((u) => u.email.toLowerCase() === email)) {
      return { ok: false, error: 'Email is already registered.' }
    }
    if (users.some((u) => u.studentId && u.studentId === String(data.studentId).trim())) {
      return { ok: false, error: 'Student ID is already registered.' }
    }
    const id = Math.max(0, ...users.map((u) => u.id)) + 1
    const newUser = {
      id,
      role: 'student',
      name: data.name.trim(),
      studentId: String(data.studentId).trim(),
      email,
      password: data.password,
      course: data.course.trim(),
      contact: data.contact.trim(),
    }
    setUsers((prev) => [...prev, newUser])
    setSession({ id })
    notifyBrowser('Welcome to Back2You', `Account created for ${newUser.name}`)
    return { ok: true }
  }

  function logout() {
    setSession(null)
  }

  function updateUser(id, patch) {
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...patch } : u)))
  }

  function resetUsers(freshUsers) {
    setUsers(freshUsers)
  }

  const value = { user, users, session, login, register, logout, updateUser, resetUsers }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
