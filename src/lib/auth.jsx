import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { api } from '../api/index.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined) // undefined = ачаалж байна
  const refresh = useCallback(async () => setUser((await api.currentUser()) ?? null), [])
  useEffect(() => {
    refresh()
    return api.onAuthChange(refresh)
  }, [refresh])
  return <AuthContext.Provider value={{ user, refresh }}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
