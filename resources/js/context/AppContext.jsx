import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import * as dataService from '../services/dataService'

const AppContext = createContext(null)

let toastSeq = 0

export function AppProvider({ children }) {
  // ---------- AUTH ----------
  const [user, setUser] = useState(() => dataService.getStoredUser())
  const [authReady, setAuthReady] = useState(() => !dataService.isApiMode())

  useEffect(() => {
    if (!dataService.isApiMode()) return
    let active = true
    dataService.me().then((u) => {
      if (!active) return
      setUser(u)
      setAuthReady(true)
    }).catch(() => {
      if (active) setAuthReady(true)
    })
    return () => { active = false }
  }, [])

  const login = useCallback(async (roleOrCredentials) => {
    const payload = typeof roleOrCredentials === 'string'
      ? { role: roleOrCredentials }
      : roleOrCredentials
    const u = await dataService.login(payload)
    setUser(u)
    return u
  }, [])

  const logout = useCallback(async () => {
    await dataService.logout()
    setUser(null)
  }, [])

  const updateUser = useCallback(async (patch) => {
    setUser((prev) => ({ ...prev, ...patch }))
    const updated = await dataService.updateProfile(patch)
    if (updated) setUser(updated)
  }, [])

  // ---------- NOTIFICATIONS ----------
  const [notifs, setNotifs] = useState(() => dataService.getStoredNotifications())

  useEffect(() => {
    let active = true
    dataService.getNotifications().then((data) => {
      if (active && data) setNotifs(data)
    }).catch(() => {})
    return () => { active = false }
  }, [user?.id])

  useEffect(() => {
    dataService.saveStoredNotifications(notifs)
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
    dataService.markNotificationRead(id).catch(() => {})
  }, [])

  const markAllNotifsRead = useCallback(() => {
    setNotifs((prev) => {
      const next = { ...prev }
      if (user) {
        next[user.role] = (next[user.role] || []).map((n) => ({ ...n, unread: false }))
      }
      return next
    })
    dataService.markAllNotificationsRead().catch(() => {})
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
    authReady,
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
