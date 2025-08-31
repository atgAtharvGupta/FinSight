import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ElevatedBlueButton from '../components/ElevatedBlueButton'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { login } = useAuth()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    // Dummy credentials check for demo
    if (email === 'admin@gmail.com' && password === 'abc123') {
      login()
      navigate('/chat')
      setLoading(false)
      return
    }

    setError('Invalid credentials. Use email: admin, password: abc123')
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-[#111827] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-gray-200 mb-8">Sign in to your account</h2>
        </div>

        <div className="bg-[#1e1f20] py-8 px-6 shadow-lg rounded-lg border border-gray-700">
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-400">Email address</label>
              <div className="mt-1">
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="appearance-none block w-full px-3 py-2 bg-[#131314] border border-gray-600 rounded-md shadow-sm placeholder-gray-500 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-white"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-400">Password</label>
              <div className="mt-1">
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="appearance-none block w-full px-3 py-2 bg-[#131314] border border-gray-600 rounded-md shadow-sm placeholder-gray-500 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-white"
                  placeholder="Password"
                />
              </div>
            </div>

            {error && (
              <div className="bg-red-800/50 text-red-300 px-4 py-3 rounded-md border border-red-700">
                <p>{error}</p>
              </div>
            )}

            <div>
              <ElevatedBlueButton type="submit" disabled={loading} className="w-full py-3 px-6">
                {loading ? 'Signing in...' : 'Sign in'}
              </ElevatedBlueButton>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
