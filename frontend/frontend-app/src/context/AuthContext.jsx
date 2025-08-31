import React, { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    try {
      return typeof window !== 'undefined' && localStorage.getItem('isLoggedIn') === 'true'
    } catch (e) {
      return false
    }
  })

  useEffect(() => {
    // keep localStorage in sync if state changes elsewhere
    try {
      if (isAuthenticated) localStorage.setItem('isLoggedIn', 'true')
      else localStorage.removeItem('isLoggedIn')
    } catch (e) {
      // ignore
    }
  }, [isAuthenticated])

  const login = () => {
    try {
      localStorage.setItem('isLoggedIn', 'true')
    } catch (e) {}
    setIsAuthenticated(true)
  }

  const logout = () => {
    try {
      localStorage.removeItem('isLoggedIn')
    } catch (e) {}
    setIsAuthenticated(false)
  }

  return (
    <AuthContext.Provider value={{ isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
