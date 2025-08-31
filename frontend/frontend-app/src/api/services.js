import axios from './axios'

// Company Search Services
export const searchCompanies = async (query) => {
  try {
    const response = await axios.post('/search-companies', { query })
    return response.data
  } catch (error) {
    console.error('Error searching companies:', error)
    throw error
  }
}

export const getAllCompanies = async () => {
  try {
    const response = await axios.get('/companies')
    return response.data
  } catch (error) {
    console.error('Error fetching companies:', error)
    throw error
  }
}

// News Services
export const getCompanyNews = async (companyName) => {
  try {
    const response = await axios.get(`/news/${encodeURIComponent(companyName)}`)
    return response.data
  } catch (error) {
    console.error('Error fetching company news:', error)
    throw error
  }
}

// Sentiment Analysis Services
export const analyzeSentiment = async (text) => {
  try {
    const response = await axios.post('/analyze-sentiment', { text })
    return response.data
  } catch (error) {
    console.error('Error analyzing sentiment:', error)
    throw error
  }
}

export const analyzeNewsWithSentiment = async (companyName) => {
  try {
    // First, search for the company to validate it exists in the database
    const searchResponse = await axios.post('/companies/search', { 
      query: companyName 
    })
    
    if (searchResponse.data.total_matches === 0) {
      throw new Error('Company not found in our database. Please try a different company name.')
    }
    
    // Use the exact company name from the database for better matching
    const exactCompanyName = searchResponse.data.companies[0].company_name
    
    // Now get news sentiment analysis with the exact company name
    const response = await axios.post('/news-sentiment-analysis', { 
      company_name: exactCompanyName 
    })
    return response.data
  } catch (error) {
    console.error('Error analyzing news sentiment:', error)
    throw error
  }
}

// Company Search Services
export const getCompanySuggestions = async (query) => {
  try {
    const response = await axios.get(`/companies/suggestions/${encodeURIComponent(query)}`)
    return response.data
  } catch (error) {
    console.error('Error getting company suggestions:', error)
    throw error
  }
}

// Portfolio Services
export const getPortfolio = async () => {
  try {
    const response = await axios.get('/portfolio/')
    return response.data
  } catch (error) {
    console.error('Error fetching portfolio:', error)
    throw error
  }
}

export const addToPortfolio = async (ticker) => {
  try {
    const response = await axios.post('/portfolio/', { ticker })
    return response.data
  } catch (error) {
    console.error('Error adding to portfolio:', error)
    throw error
  }
}

export const removeFromPortfolio = async (stockId) => {
  try {
    const response = await axios.delete(`/portfolio/${stockId}`)
    return response.data
  } catch (error) {
    console.error('Error removing from portfolio:', error)
    throw error
  }
}

// Utility function to handle API errors
export const handleApiError = (error) => {
  if (error.response) {
    // Server responded with error status
    return {
      message: error.response.data.detail || 'An error occurred',
      status: error.response.status
    }
  } else if (error.request) {
    // Request was made but no response received
    return {
      message: 'No response from server. Please check if the backend is running.',
      status: null
    }
  } else {
    // Something else happened
    return {
      message: error.message || 'An unexpected error occurred',
      status: null
    }
  }
}
