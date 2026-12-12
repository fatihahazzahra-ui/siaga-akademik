import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { USERS, NOTIFIKASI } from '../data/mockData'

const AppContext = createContext(null)

const LS_USER = 'siaga_user'
const LS_NOTIFS = 'siaga_notifs'

function loadNotifs() {
  try {
    const raw = localStorage.getItem(LS_NOTIFS)
    if (raw) return JSON.parse(raw)
  } catch (e) { /* ignore */ }
  return NOTIFIKASI
}

let toastSeq = 0

export function AppProvider({ children }) {
  // ---------- AUTH ----------
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(LS_USER)
      return raw ? JSON.parse(raw) : null
    } catch (e) {
      return null
    }
  })

  const login = useCallback((role) => {
    const u = USERS[role] || USERS.mahasiswa
    localStorage.setItem(LS_USER, JSON.stringify(u))
    setUser(u)
    return u
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(LS_USER)
    setUser(null)
  }, [])

  const updateUser = useCallback((patch) => {
    setUser((prev) => {
      const next = { ...prev, ...patch }
      localStorage.setItem(LS_USER, JSON.stringify(next))
      return next
    })
  }, [])

  // ---------- NOTIFICATIONS ----------
  const [notifs, setNotifs] = useState(loadNotifs)

  useEffect(() => {
    localStorage.setItem(LS_NOTIFS, JSON.stringify(notifs))
  }, [notifs])

  const myNotifs = useMemo(() => (user ? notifs[user.role] || [] : []), [notifs, user])
  const unreadCount = useMemo(() => myNotifs.filter((n) => n.unread).length, [myNotifs])

  const markNotifRead = useCallback((id) => {
    setNotifs((prev) => {
      const next = { ...prev }
      Object.keys(next).forEach((role) => {
        next[role] = next[role].map((n) => (n.id === id ? { ...n, unread: false } : n))
      })
      return next
    })
  }, [])

  const markAllNotifsRead = useCallback(() => {
    setNotifs((prev) => {
      const next = { ...prev }
      if (user) {
        next[user.role] = (next[user.role] || []).map((n) => ({ ...n, unread: false }))
      }
      return next
    })
  }, [user])

  const addNotif = useCallback((role, notif) => {
    setNotifs((prev) => ({
      ...prev,
      [role]: [{ ...notif, id: `nt${Date.now()}`, unread: true }, ...(prev[role] || [])],
    }))
  }, [])

  // ---------- TOAST ----------
  const [toasts, setToasts] = useState([])

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const toast = useCallback((type, title, desc = '') => {
    const id = `ts${++toastSeq}`
    setToasts((prev) => [...prev.slice(-3), { id, type, title, desc }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 4000)
  }, [])

  const value = {
    user,
    login,
    logout,
    updateUser,
    notifs,
    myNotifs,
    unreadCount,
    markNotifRead,
    markAllNotifsRead,
    addNotif,
    toasts,
    toast,
    dismissToast,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp harus dipakai di dalam AppProvider')
  return ctx
}
