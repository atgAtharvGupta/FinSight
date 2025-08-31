# in backend/database.py
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

SQLALCHEMY_DATABASE_URL = "sqlite:///./app.db"
STOCKS_DATABASE_URL = "sqlite:///./stocks.db"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Separate engine for stocks database
stocks_engine = create_engine(
    STOCKS_DATABASE_URL, connect_args={"check_same_thread": False}
)
StocksSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=stocks_engine)

Base = declarative_base()