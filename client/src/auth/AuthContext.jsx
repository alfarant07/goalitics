import { createContext, useContext, useState } from 'react'
import { login as apiLogin } from '../data/api'

const KEY = 'goalitics.user'
const AuthContext = createContext(null)

function readStoredUser() {
  try {
    const u = JSON.parse(localStorage.getItem(KEY))
    return u && typeof u.id === 'number' && typeof u.username === 'string' ? u : null
  } catch {
    return null
  }
}

function store(user) {
  try {
    if (user) localStorage.setItem(KEY, JSON.stringify(user))
    else localStorage.removeItem(KEY)
  } catch {
    // storage blocked (private mode): login still works for this tab
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser)

  const login = async (username, password) => {
    const u = await apiLogin(username, password)
    store(u)
    setUser(u)
  }
  const logout = () => {
    store(null)
    setUser(null)
  }

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext)
