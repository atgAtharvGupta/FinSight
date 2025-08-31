import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav className="bg-[#1e1f20] border-b border-gray-700 text-gray-200 px-6 py-4">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <div className="flex gap-8">
          <NavLink 
            to="/dashboard" 
            className={({ isActive }) => 
              `font-medium transition-colors ${
                isActive 
                  ? 'text-blue-400 border-b-2 border-blue-400 pb-1' 
                  : 'text-gray-300 hover:text-blue-400'
              }`
            }
          >
            Dashboard
          </NavLink>
          <NavLink 
            to="/chat" 
            className={({ isActive }) => 
              `font-medium transition-colors ${
                isActive 
                  ? 'text-blue-400 border-b-2 border-blue-400 pb-1' 
                  : 'text-gray-300 hover:text-blue-400'
              }`
            }
          >
            Chat
          </NavLink>
        </div>
        <div>
          <button 
            onClick={handleLogout} 
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md font-medium transition-colors"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  )
}
