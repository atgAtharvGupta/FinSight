# at the top of main.py
import model as models
from database import SessionLocal, engine, StocksSessionLocal, stocks_engine

models.Base.metadata.create_all(bind=engine)
# Create stocks table metadata (the actual table is created by seed_database.py)
models.Base.metadata.create_all(bind=stocks_engine)

# in backend/main.py
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from transformers import pipeline
from gnews import GNews
from typing import List, Dict, Any

import schemas
from database import SessionLocal, engine, StocksSessionLocal, stocks_engine

models.Base.metadata.create_all(bind=engine)

app = FastAPI()

# --- Initialize ML Models ---
try:
    # The model has three labels: positive, negative, neutral
    sentiment_analyzer = pipeline("sentiment-analysis", model="ProsusAI/finbert")
except Exception as e:
    print(f"Warning: Could not load sentiment analysis model: {e}")
    sentiment_analyzer = None

# --- CORS Middleware ---
import os
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:5173", 
        "https://your-frontend-domain.vercel.app",  # Replace with your actual frontend URL
        "https://your-frontend-domain.netlify.app"  # Replace with your actual frontend URL
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Dependency for Database Session ---
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# --- Dependency for Stocks Database Session ---
def get_stocks_db():
    db = StocksSessionLocal()
    try:
        yield db
    finally:
        db.close()

# --- API Endpoints ---

@app.get("/")
def read_root():
    return {"message": "Welcome to the Stock Analysis API!"}

@app.post("/login")
def demo_login(credentials: dict):
    # NOTE: This is an insecure demo login. Do not use in production.
    if credentials.get("username") == "user" and credentials.get("password") == "password123":
        return {"message": "Login successful"}
    raise HTTPException(status_code=401, detail="Invalid credentials")

@app.get("/portfolio", response_model=list[schemas.Stock])
def read_portfolio(db: Session = Depends(get_db)):
    stocks = db.query(models.PortfolioStock).all()
    return stocks

@app.post("/portfolio", response_model=schemas.Stock)
def add_stock_to_portfolio(stock: schemas.StockCreate, db: Session = Depends(get_db)):
    db_stock = models.PortfolioStock(ticker=stock.ticker.upper())
    db.add(db_stock)
    db.commit()
    db.refresh(db_stock)
    return db_stock

@app.delete("/portfolio/{stock_id}")
def delete_stock_from_portfolio(stock_id: int, db: Session = Depends(get_db)):
    db_stock = db.query(models.PortfolioStock).filter(models.PortfolioStock.id == stock_id).first()
    if db_stock is None:
        raise HTTPException(status_code=404, detail="Stock not found")
    db.delete(db_stock)
    db.commit()
    return {"message": "Stock deleted successfully"}

# --- Helper Functions ---
def fetch_google_news(company_name: str) -> List[Dict[str, Any]]:
    """Fetch Google news articles for a given company"""
    try:
        # Initialize GNews to search in India
        google_news = GNews(language='en', country='IN')
        
        # Set the period (e.g., last 7 days)
        google_news.period = '7d'
        
        # Get news articles
        articles = google_news.get_news(company_name)
        
        return articles
    except Exception as e:
        print(f"Error fetching news: {e}")
        return []

# --- New API Endpoints ---

@app.post("/analyze-sentiment")
def analyze_sentiment(data: Dict[str, str]):
    """Analyze sentiment of a given text/headline"""
    try:
        text = data.get("text", "")
        if not text:
            raise HTTPException(status_code=400, detail="Text is required")
        
        if sentiment_analyzer is None:
            raise HTTPException(status_code=503, detail="Sentiment analysis model not available")
        
        result = sentiment_analyzer(text)
        
        return {
            "text": text,
            "sentiment": result[0]["label"],
            "confidence": result[0]["score"]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error analyzing sentiment: {str(e)}")

@app.get("/news/{company_name}")
def get_company_news(company_name: str):
    """Get recent news articles for a company"""
    try:
        articles = fetch_google_news(company_name)
        
        if not articles:
            return {
                "company": company_name,
                "articles": [],
                "message": "No articles found or error fetching news"
            }
        
        return {
            "company": company_name,
            "articles": articles,
            "count": len(articles)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching news: {str(e)}")

@app.post("/news-sentiment-analysis")
def analyze_news_sentiment(data: Dict[str, str]):
    """Get news for a company and analyze sentiment of headlines"""
    try:
        company_name = data.get("company_name", "")
        if not company_name:
            raise HTTPException(status_code=400, detail="Company name is required")
        
        if sentiment_analyzer is None:
            raise HTTPException(status_code=503, detail="Sentiment analysis model not available")
        
        # Fetch news articles
        articles = fetch_google_news(company_name)
        
        if not articles:
            return {
                "company": company_name,
                "articles": [],
                "message": "No articles found"
            }
        
        # Analyze sentiment for each headline
        analyzed_articles = []
        for article in articles:
            try:
                headline = article.get("title", "")
                if headline:
                    sentiment_result = sentiment_analyzer(headline)
                    article["sentiment"] = {
                        "label": sentiment_result[0]["label"],
                        "confidence": sentiment_result[0]["score"]
                    }
                else:
                    article["sentiment"] = {
                        "label": "neutral",
                        "confidence": 0.0
                    }
                analyzed_articles.append(article)
            except Exception as e:
                # If sentiment analysis fails for one article, continue with others
                article["sentiment"] = {
                    "label": "error",
                    "confidence": 0.0,
                    "error": str(e)
                }
                analyzed_articles.append(article)
        
        return {
            "company": company_name,
            "articles": analyzed_articles,
            "count": len(analyzed_articles)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error in news sentiment analysis: {str(e)}")

# --- Company Search Endpoints ---

@app.post("/companies/search", response_model=schemas.CompanySearchResponse)
def search_companies(request: schemas.CompanySearchRequest, db: Session = Depends(get_stocks_db)):
    """
    Search for companies in the stocks database by company name or ticker.
    Returns matching companies for autocomplete/suggestion functionality.
    """
    try:
        query = request.query.strip().lower()
        if not query:
            return schemas.CompanySearchResponse(companies=[], total_matches=0)
        
        # Search for companies where company_name or ticker contains the query
        stock_objects = db.query(models.Stock).filter(
            (models.Stock.company_name.ilike(f"%{query}%")) |
            (models.Stock.ticker.ilike(f"%{query}%"))
        ).limit(10).all()  # Limit to 10 results for performance
        
        # Convert Stock objects to Company schema objects
        companies = [
            schemas.Company(
                id=stock.id,
                company_name=stock.company_name,
                ticker=stock.ticker
            ) for stock in stock_objects
        ]
        
        return schemas.CompanySearchResponse(
            companies=companies,
            total_matches=len(companies)
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error searching companies: {str(e)}")

@app.get("/companies/all", response_model=List[schemas.Company])
def get_all_companies(db: Session = Depends(get_stocks_db)):
    """
    Get all companies from the stocks database.
    Use with caution as this might return a large dataset.
    """
    try:
        stock_objects = db.query(models.Stock).all()
        companies = [
            schemas.Company(
                id=stock.id,
                company_name=stock.company_name,
                ticker=stock.ticker
            ) for stock in stock_objects
        ]
        return companies
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching companies: {str(e)}")

@app.get("/companies/suggestions/{query}")
def get_company_suggestions(query: str, db: Session = Depends(get_stocks_db)):
    """
    Get company suggestions for autocomplete functionality.
    Returns top 5 matches for better performance.
    """
    try:
        query = query.strip().lower()
        if not query:
            return {"suggestions": []}
        
        # Get top 5 suggestions
        companies = db.query(models.Stock).filter(
            (models.Stock.company_name.ilike(f"%{query}%")) |
            (models.Stock.ticker.ilike(f"%{query}%"))
        ).limit(5).all()
        
        suggestions = []
        for company in companies:
            suggestions.append({
                "id": company.id,
                "company_name": company.company_name,
                "ticker": company.ticker,
                "display_text": f"{company.company_name} ({company.ticker})"
            })
        
        return {"suggestions": suggestions}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error getting suggestions: {str(e)}")

# You will add the /chat/analyze endpoint here later.