import React, { useState, useEffect, useRef } from 'react'
import { 
  searchCompanies, 
  getCompanySuggestions,
  analyzeNewsWithSentiment, 
  analyzeSentiment, 
  handleApiError 
} from '../api/services'

export default function ChatPage() {
  const [history, setHistory] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [companySuggestions, setCompanySuggestions] = useState([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const searchContainerRef = useRef(null)

  // Search for companies as user types
  useEffect(() => {
    const searchTimer = setTimeout(async () => {
      if (input.length > 1) {
        try {
          const result = await getCompanySuggestions(input)
          setCompanySuggestions(result.suggestions || [])
          setShowSuggestions(result.suggestions && result.suggestions.length > 0)
        } catch (error) {
          console.error('Error getting company suggestions:', error)
          setCompanySuggestions([])
          setShowSuggestions(false)
        }
      } else {
        setCompanySuggestions([])
        setShowSuggestions(false)
      }
    }, 300) // Debounce search

    return () => clearTimeout(searchTimer)
  }, [input])

  // Handle click outside to close suggestions
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target)) {
        setShowSuggestions(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!input.trim()) return
    
    const userMsg = { from: 'user', text: input }
    setHistory((h) => [...h, userMsg])
    const currentInput = input
    setInput('')
    setShowSuggestions(false)
    setLoading(true)
    
    try {
      // Try to get news analysis for the company
      const result = await analyzeNewsWithSentiment(currentInput)
      const botText = formatNewsResponse(result)
      setHistory((h) => [...h, { from: 'bot', text: botText, data: result }])
    } catch (error) {
      const errorInfo = handleApiError(error)
      setHistory((h) => [...h, { 
        from: 'bot', 
        text: `Error: ${errorInfo.message}. Please try entering a company name from our database.` 
      }])
    } finally {
      setLoading(false)
    }
  }

  const handleSuggestionClick = (company) => {
    setInput(company.company_name)
    setShowSuggestions(false)
  }

  const formatNewsResponse = (data) => {
    if (!data || !data.articles) return 'No news data available'
    
    const { articles, company, summary } = data
    let response = `📊 News Analysis for ${company}\n\n`
    
    if (summary) {
      response += `📈 Overall Sentiment: ${summary.overall_sentiment}\n`
      response += `📰 Total Articles: ${summary.total_articles}\n`
      response += `✅ Positive: ${summary.positive_count}\n`
      response += `⚠️  Neutral: ${summary.neutral_count}\n`
      response += `❌ Negative: ${summary.negative_count}\n\n`
    }
    
    response += "📰 Recent News:\n"
    articles.slice(0, 5).forEach((article, index) => {
      const sentiment = article.sentiment?.label || 'unknown'
      const score = article.sentiment?.score ? (article.sentiment.score * 100).toFixed(1) : 'N/A'
      const emoji = sentiment === 'positive' ? '✅' : sentiment === 'negative' ? '❌' : '⚠️'
      
      response += `\n${index + 1}. ${emoji} ${article.title}\n`
      response += `   Sentiment: ${sentiment} (${score}%)\n`
      if (article.published) response += `   Published: ${article.published}\n`
    })
    
    return response
  }

  return (
    <div className="min-h-screen bg-[#111827] text-gray-200 flex flex-col">
      <div className="flex-1 max-w-6xl mx-auto w-full p-6 flex flex-col">
        <h1 className="text-3xl font-bold mb-8 text-center">News Analysis Chat</h1>
        
        <div className="flex-1 bg-[#1e1f20] rounded-lg border border-gray-700 p-6 mb-6 flex flex-col">
          <div className="flex-1 overflow-auto mb-4 space-y-4">
            {history.length === 0 && (
              <div className="text-center text-gray-400 mt-12">
                <p className="text-lg">Welcome to the News Analysis Chat!</p>
                <p>Enter a company name to get AI-powered sentiment analysis of recent news.</p>
                <p className="text-sm mt-2">Try companies like: Reliance, TCS, HDFC Bank, Infosys, etc.</p>
              </div>
            )}
            {history.map((m, i) => (
              <div key={i} className={`p-4 rounded-lg ${
                m.from === 'user' 
                  ? 'bg-blue-600/20 border border-blue-500/30 ml-12' 
                  : 'bg-gray-700/50 border border-gray-600/50 mr-12'
              }`}>
                <div className="text-sm font-medium mb-2 text-gray-300">
                  {m.from === 'user' ? 'You' : 'AI Assistant'}
                </div>
                <pre className="whitespace-pre-wrap text-gray-200 font-normal">{m.text}</pre>
              </div>
            ))}
            {loading && (
              <div className="bg-gray-700/50 border border-gray-600/50 mr-12 p-4 rounded-lg">
                <div className="text-sm font-medium mb-2 text-gray-300">AI Assistant</div>
                <div className="text-gray-400">Analyzing news...</div>
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit} className="relative z-40">
            <div className="flex gap-4">
              <div className="flex-1 relative" ref={searchContainerRef}>
                <input 
                  value={input} 
                  onChange={(e) => setInput(e.target.value)} 
                  className="w-full px-4 py-3 bg-[#131314] border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500" 
                  placeholder="Enter company name (e.g., Reliance, TCS, HDFC)" 
                  disabled={loading}
                  onFocus={() => setShowSuggestions(companySuggestions.length > 0)}
                />
                
                {/* Company Suggestions Dropdown */}
                {showSuggestions && companySuggestions.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-[#1e1f20] border border-gray-600 rounded-md shadow-xl z-50 min-h-[100px] max-h-64 overflow-auto">
                    {companySuggestions.map((company) => (
                      <div
                        key={company.id}
                        className="px-4 py-3 hover:bg-gray-700 cursor-pointer border-b border-gray-700 last:border-b-0 transition-colors"
                        onMouseDown={(e) => e.preventDefault()} // Prevent input blur
                        onClick={() => handleSuggestionClick(company)}
                      >
                        <div className="text-white font-medium text-sm">{company.company_name}</div>
                        <div className="text-gray-400 text-xs mt-1">{company.ticker}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              
              <button 
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white px-6 py-3 rounded-md font-medium transition-colors" 
                disabled={loading}
              >
                {loading ? 'Analyzing...' : 'Analyze'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
