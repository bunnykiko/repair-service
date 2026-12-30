import { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)

const users = {
  director: { name: 'Анна Петрова', role: 'director', title: 'Директор' },
  master: { name: 'Иван Соколов', role: 'master', title: 'Мастер' },
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() =>
    JSON.parse(localStorage.getItem('crm-user') || 'null')
  )

  const login = (role) => {
    localStorage.setItem('crm-user', JSON.stringify(users[role]))
    setUser(users[role])
  }

  const logout = () => {
    localStorage.removeItem('crm-user')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)