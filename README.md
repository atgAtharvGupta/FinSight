# 📈 FastAPI News Sentiment Analysis Platform

A full-stack web application that provides AI-powered sentiment analysis of news articles for companies in the Indian stock market. Built with FastAPI backend and React frontend.

## 🚀 Features

### 📰 News Sentiment Analysis
- **Real-time News Fetching**: Get latest news articles for any company from Google News
- **AI-Powered Sentiment Analysis**: Uses FinBERT model to analyze sentiment (Positive/Negative/Neutral)
- **Comprehensive Analysis**: Provides sentiment scores, article summaries, and detailed insights
- **Company Validation**: Validates company names against NIFTY 100 database

### 💼 Portfolio Management
- **Add/Remove Stocks**: Manage your stock portfolio
- **Stock Tracking**: Keep track of your favorite companies
- **Real-time Updates**: Sync portfolio data with the backend

### 🔍 Smart Company Search
- **Auto-suggestions**: Real-time company name suggestions as you type
- **Fuzzy Matching**: Find companies even with partial names
- **NIFTY 100 Database**: Complete database of Indian stock market companies

### 🎨 Modern UI/UX
- **Dark Theme**: Modern dark-themed interface
- **Responsive Design**: Works on desktop and mobile devices
- **Real-time Chat Interface**: Intuitive chat-based interaction
- **Loading States**: Smooth loading animations and feedback

## 🛠️ Tech Stack

### Backend
- **FastAPI**: Modern, fast web framework for building APIs
- **SQLAlchemy**: SQL toolkit and ORM
- **SQLite**: Lightweight database for development
- **Transformers**: Hugging Face transformers for sentiment analysis
- **GNews**: Google News API for fetching news articles
- **Pydantic**: Data validation using Python type annotations

### Frontend
- **React**: Modern JavaScript library for building user interfaces
- **Vite**: Fast build tool and development server
- **Tailwind CSS**: Utility-first CSS framework
- **Axios**: HTTP client for API requests
- **React Router**: Declarative routing for React

### AI/ML
- **FinBERT**: Financial sentiment analysis model from ProsusAI
- **Sentiment Analysis**: Real-time sentiment scoring of news articles

## 📋 Prerequisites

- Python 3.9+
- Node.js 16+
- npm or yarn

## 🚀 Installation & Setup

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/fastapi-news-sentiment.git
cd fastapi-news-sentiment
```

### 2. Backend Setup
```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Seed the database with NIFTY 100 companies
python seed_database.py

# Start the FastAPI server
uvicorn main:app --reload
```

The backend will be available at: `http://127.0.0.1:8000`

### 3. Frontend Setup
```bash
# Navigate to frontend directory
cd frontend/frontend-app

# Install dependencies
npm install

# Start the development server
npm run dev
```

The frontend will be available at: `http://localhost:5173`

## 📁 Project Structure

```
fastapi-news-sentiment/
│
├── backend/                    # FastAPI Backend
│   ├── main.py                # Main FastAPI application
│   ├── model.py               # SQLAlchemy models
│   ├── schemas.py             # Pydantic schemas
│   ├── database.py            # Database configuration
│   ├── seed_database.py       # Database seeding script
│   ├── stocks.db              # SQLite database
│   └── requirements.txt       # Python dependencies
│
├── frontend/                   # React Frontend
│   └── frontend-app/
│       ├── src/
│       │   ├── api/           # API service functions
│       │   ├── pages/         # React pages/components
│       │   ├── App.jsx        # Main App component
│       │   └── main.jsx       # Entry point
│       ├── package.json       # Node.js dependencies
│       └── vite.config.js     # Vite configuration
│
└── README.md                  # Project documentation
```

## 🔧 API Endpoints

### News & Sentiment Analysis
- `POST /news-sentiment-analysis` - Analyze news sentiment for a company
- `GET /news/{company_name}` - Get news articles for a company
- `POST /analyze-sentiment` - Analyze sentiment of custom text

### Company Search
- `POST /companies/search` - Search companies in database
- `GET /companies/suggestions/{query}` - Get company suggestions
- `GET /companies/all` - Get all companies

### Portfolio Management
- `GET /portfolio` - Get user portfolio
- `POST /portfolio` - Add stock to portfolio
- `DELETE /portfolio/{stock_id}` - Remove stock from portfolio

## 💡 Usage Examples

### 1. Analyze Company News
1. Open the chat interface
2. Type a company name (e.g., "Reliance Industries", "TCS", "HDFC Bank")
3. Get real-time sentiment analysis of recent news articles

### 2. Portfolio Management
1. Navigate to the Dashboard
2. Add companies to your portfolio
3. Track your favorite stocks

### 3. Company Search
1. Start typing any company name
2. Get instant suggestions from the NIFTY 100 database
3. Click on suggestions to auto-complete

## 🤖 AI Models Used

- **FinBERT (ProsusAI/finbert)**: Specialized BERT model for financial sentiment analysis
- **Real-time Processing**: Sentiment analysis performed on-demand for each news article

## 🔒 Environment Variables

Create a `.env` file in the backend directory:

```env
# Database
DATABASE_URL=sqlite:///./app.db

# Add any API keys if needed
# NEWS_API_KEY=your_api_key_here
```

## 🚀 Deployment

### Backend Deployment (Railway/Heroku)
1. Update database configuration for production
2. Set environment variables
3. Deploy using platform-specific instructions

### Frontend Deployment (Vercel/Netlify)
1. Build the project: `npm run build`
2. Deploy the `dist` folder
3. Configure API base URL for production

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Hugging Face** for the FinBERT model
- **Google News** for news data
- **NIFTY 100** companies database
- **FastAPI** and **React** communities

## 📞 Support

If you have any questions or need help, please:
1. Check the [Issues](https://github.com/yourusername/fastapi-news-sentiment/issues) page
2. Create a new issue if your problem isn't already listed
3. Provide detailed information about your setup and the issue

---

⭐ **Star this repository if you found it helpful!** ⭐
