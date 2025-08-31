import React, { useEffect, useState } from 'react'
import ElevatedBlueButton from '../components/ElevatedBlueButton'
import { 
  getPortfolio, 
  addToPortfolio, 
  removeFromPortfolio, 
  searchCompanies,
  handleApiError 
} from '../api/services'

export default function DashboardPage() {
  const [portfolio, setPortfolio] = useState([])
  const [ticker, setTicker] = useState('')
  const [loading, setLoading] = useState(false)
  const [fetchingPortfolio, setFetchingPortfolio] = useState(true)
  const [companySuggestions, setCompanySuggestions] = useState([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [error, setError] = useState('')

  // Fetch portfolio on component mount
  useEffect(() => {
    fetchPortfolio()
  }, [])

  // Search for companies as user types
  useEffect(() => {
    const searchTimer = setTimeout(async () => {
      if (ticker.length > 1) {
        try {
          const result = await searchCompanies(ticker)
          setCompanySuggestions(result.companies.slice(0, 5))
          setShowSuggestions(true)
        } catch (error) {
          console.error('Error searching companies:', error)
          setCompanySuggestions([])
        }
      } else {
        setCompanySuggestions([])
        setShowSuggestions(false)
      }
    }, 300)

    return () => clearTimeout(searchTimer)
  }, [ticker])

  const fetchPortfolio = async () => {
    try {
      setFetchingPortfolio(true)
      const data = await getPortfolio()
      setPortfolio(data)
      setError('')
    } catch (error) {
      const errorInfo = handleApiError(error)
      setError(errorInfo.message)
      console.error('Error fetching portfolio:', error)
    } finally {
      setFetchingPortfolio(false)
    }
  }

  const handleAdd = async (e) => {
    e.preventDefault()
    if (!ticker.trim()) return
    
    setLoading(true)
    setError('')
    
    try {
      const newStock = await addToPortfolio(ticker.trim())
      setPortfolio(prev => [...prev, newStock])
      setTicker('')
      setShowSuggestions(false)
    } catch (error) {
      const errorInfo = handleApiError(error)
      setError(errorInfo.message)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (stockId) => {
    try {
      await removeFromPortfolio(stockId)
      setPortfolio(prev => prev.filter(stock => stock.id !== stockId))
      setError('')
    } catch (error) {
      const errorInfo = handleApiError(error)
      setError(errorInfo.message)
    }
  }

  const handleSuggestionClick = (company) => {
    setTicker(company.ticker)
    setShowSuggestions(false)
  }

  const handleClearAll = async () => {
    if (!window.confirm('Are you sure you want to remove all stocks from your portfolio?')) {
      return
    }
    
    try {
      // Remove all stocks one by one
      const deletePromises = portfolio.map(stock => removeFromPortfolio(stock.id))
      await Promise.all(deletePromises)
      setPortfolio([])
      setError('')
    } catch (error) {
      const errorInfo = handleApiError(error)
      setError(errorInfo.message)
    }
  }

  return (
    <div className="min-h-screen bg-[#111827] text-gray-200 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            My Stock Portfolio
          </h1>
          <p className="text-gray-400 text-lg">Manage your investment portfolio</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-600/20 border border-red-500/30 text-red-400 p-4 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Add Stock Form */}
        <div className="bg-[#1e1f20] p-8 rounded-xl border border-gray-700 mb-8 shadow-lg">
          <h2 className="text-xl font-semibold mb-4 text-center">Add New Stock</h2>
          <form onSubmit={handleAdd} className="flex flex-col sm:flex-row gap-4 justify-center items-end">
            <div className="flex-1 max-w-md relative">
              <label className="block text-sm font-medium text-gray-400 mb-2">Stock Ticker</label>
              <input 
                value={ticker} 
                onChange={(e) => setTicker(e.target.value)} 
                placeholder="Enter ticker (e.g. RELIANCE, TCS)" 
                className="w-full px-4 py-3 bg-[#131314] border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all" 
                disabled={loading}
                onFocus={() => setShowSuggestions(companySuggestions.length > 0)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
              />
              
              {/* Company Suggestions Dropdown */}
              {showSuggestions && companySuggestions.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-[#1e1f20] border border-gray-600 rounded-md shadow-lg z-10 max-h-48 overflow-auto">
                  {companySuggestions.map((company) => (
                    <div
                      key={company.id}
                      className="px-4 py-2 hover:bg-gray-700 cursor-pointer border-b border-gray-700 last:border-b-0"
                      onClick={() => handleSuggestionClick(company)}
                    >
                      <div className="text-white font-medium">{company.company_name}</div>
                      <div className="text-gray-400 text-sm">{company.ticker}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <ElevatedBlueButton 
              type="submit" 
              disabled={loading || !ticker.trim()} 
              className="px-8 py-3 font-semibold"
            >
              {loading ? 'Adding...' : '+ Add Stock'}
            </ElevatedBlueButton>
          </form>
        </div>

        {/* Portfolio Actions */}
        {portfolio.length > 0 && (
          <div className="flex justify-between items-center mb-6">
            <div className="text-lg text-gray-300">
              Total Stocks: <span className="font-bold text-blue-400">{portfolio.length}</span>
            </div>
            <button
              onClick={handleClearAll}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium transition-colors border border-red-500 hover:border-red-400"
            >
              Clear All
            </button>
          </div>
        )}

        {/* Portfolio Grid */}
        {fetchingPortfolio ? (
          <div className="text-center py-12">
            <div className="text-gray-400">Loading portfolio...</div>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {portfolio.map((stock) => (
              <div key={stock.id} className="bg-[#1e1f20] p-6 border border-gray-700 rounded-xl hover:bg-[#252628] hover:border-gray-600 transition-all duration-200 shadow-lg">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <div className="text-2xl font-bold text-blue-400 mb-1">{stock.ticker}</div>
                    <div className="text-sm text-gray-400">Added: {new Date(stock.added_at).toLocaleDateString()}</div>
                  </div>
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">
                    {stock.ticker.charAt(0)}
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <button 
                    onClick={() => handleDelete(stock.id)} 
                    className="flex-1 bg-red-600/20 hover:bg-red-600/30 text-red-400 hover:text-red-300 py-2 px-3 rounded-lg font-medium transition-colors border border-red-500/30 hover:border-red-400/50"
                  >
                    Remove
                  </button>
                  <button 
                    className="flex-1 bg-green-600/20 hover:bg-green-600/30 text-green-400 hover:text-green-300 py-2 px-3 rounded-lg font-medium transition-colors border border-green-500/30 hover:border-green-400/50"
                  >
                    View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!fetchingPortfolio && portfolio.length === 0 && (
          <div className="text-center text-gray-400 mt-16 bg-[#1e1f20] p-12 rounded-xl border border-gray-700">
            <div className="w-24 h-24 bg-gray-700/50 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-12 h-12 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold mb-2 text-gray-300">No stocks in your portfolio yet</h3>
            <p className="text-gray-400 mb-6">Add some stocks above to start building your investment portfolio!</p>
            <div className="text-sm text-gray-500">
              Try adding popular Indian stocks like: RELIANCE, TCS, INFY, HDFC
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
