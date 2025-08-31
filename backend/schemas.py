# in backend/schemas.py
from pydantic import BaseModel
from datetime import datetime
from typing import List

class StockBase(BaseModel):
    ticker: str

class StockCreate(StockBase):
    pass

class Stock(StockBase):
    id: int
    added_at: datetime

    class Config:
        orm_mode = True

class CompanyBase(BaseModel):
    company_name: str
    ticker: str

class Company(CompanyBase):
    id: int

    class Config:
        orm_mode = True

class CompanySearchRequest(BaseModel):
    query: str

class CompanySearchResponse(BaseModel):
    companies: List[Company]
    total_matches: int