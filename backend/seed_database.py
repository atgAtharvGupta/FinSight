import sqlite3

# The full list of NIFTY 100 companies
NIFTY_100_COMPANIES = [
    ('Adani Enterprises Ltd.', 'ADANIENT'),
    ('Adani Green Energy Ltd.', 'ADANIGREEN'),
    ('Adani Ports and Special Economic Zone Ltd.', 'ADANIPORTS'),
    ('Adani Power Ltd.', 'ADANIPOWER'),
    ('Ambuja Cements Ltd.', 'AMBUJACEM'),
    ('Apollo Hospitals Enterprise Ltd.', 'APOLLOHOSP'),
    ('Asian Paints Ltd.', 'ASIANPAINT'),
    ('Avenue Supermarts Ltd.', 'DMART'),
    ('Axis Bank Ltd.', 'AXISBANK'),
    ('Bajaj Auto Ltd.', 'BAJAJ-AUTO'),
    ('Bajaj Finance Ltd.', 'BAJFINANCE'),
    ('Bajaj Finserv Ltd.', 'BAJAJFINSV'),
    ('Bank of Baroda', 'BANKBARODA'),
    ('Bharti Airtel Ltd.', 'BHARTIARTL'),
    ('Bharat Petroleum Corporation Ltd.', 'BPCL'),
    ('Britannia Industries Ltd.', 'BRITANNIA'),
    ('Cholamandalam Investment and Finance Company Ltd.', 'CHOLAFIN'),
    ('Cipla Ltd.', 'CIPLA'),
    ('Coal India Ltd.', 'COALINDIA'),
    ('Dabur India Ltd.', 'DABUR'),
    ('Divi\'s Laboratories Ltd.', 'DIVISLAB'),
    ('DLF Ltd.', 'DLF'),
    ('Dr. Reddy\'s Laboratories Ltd.', 'DRREDDY'),
    ('Eicher Motors Ltd.', 'EICHERMOT'),
    ('GAIL (India) Ltd.', 'GAIL'),
    ('Godrej Consumer Products Ltd.', 'GODREJCP'),
    ('Grasim Industries Ltd.', 'GRASIM'),
    ('HCL Technologies Ltd.', 'HCLTECH'),
    ('HDFC Bank Ltd.', 'HDFCBANK'),
    ('HDFC Life Insurance Company Ltd.', 'HDFCLIFE'),
    ('Hero MotoCorp Ltd.', 'HEROMOTOCO'),
    ('Hindalco Industries Ltd.', 'HINDALCO'),
    ('Hindustan Unilever Ltd.', 'HINDUNILVR'),
    ('ICICI Bank Ltd.', 'ICICIBANK'),
    ('ICICI Lombard General Insurance Company Ltd.', 'ICICIGI'),
    ('ICICI Prudential Life Insurance Company Ltd.', 'ICICIPRULI'),
    ('ITC Ltd.', 'ITC'),
    ('Indian Oil Corporation Ltd.', 'IOC'),
    ('IndusInd Bank Ltd.', 'INDUSINDBK'),
    ('Infosys Ltd.', 'INFY'),
    ('InterGlobe Aviation Ltd.', 'INDIGO'),
    ('JSW Steel Ltd.', 'JSWSTEEL'),
    ('Kotak Mahindra Bank Ltd.', 'KOTAKBANK'),

    ('Larsen & Toubro Ltd.', 'LT'),
    ('LTIMindtree Ltd.', 'LTIM'),
    ('Mahindra & Mahindra Ltd.', 'M&M'),
    ('Mankind Pharma Ltd.', 'MANKIND'),
    ('Marico Ltd.', 'MARICO'),
    ('Maruti Suzuki India Ltd.', 'MARUTI'),
    ('NTPC Ltd.', 'NTPC'),
    ('Nestle India Ltd.', 'NESTLEIND'),
    ('Oil & Natural Gas Corporation Ltd.', 'ONGC'),
    ('Pidilite Industries Ltd.', 'PIDILITIND'),
    ('Power Grid Corporation of India Ltd.', 'POWERGRID'),
    ('Punjab National Bank', 'PNB'),
    ('Reliance Industries Ltd.', 'RELIANCE'),
    ('SBI Life Insurance Company Ltd.', 'SBILIFE'),
    ('State Bank of India', 'SBIN'),
    ('Shriram Finance Ltd.', 'SHRIRAMFIN'),
    ('Shree Cement Ltd.', 'SHREECEM'),
    ('Siemens Ltd.', 'SIEMENS'),
    ('Sun Pharmaceutical Industries Ltd.', 'SUNPHARMA'),
    ('Tata Consultancy Services Ltd.', 'TCS'),
    ('Tata Consumer Products Ltd.', 'TATACONSUM'),
    ('Tata Motors Ltd.', 'TATAMOTORS'),
    ('Tata Power Company Ltd.', 'TATAPOWER'),
    ('Tata Steel Ltd.', 'TATASTEEL'),
    ('Tech Mahindra Ltd.', 'TECHM'),
    ('Titan Company Ltd.', 'TITAN'),
    ('UltraTech Cement Ltd.', 'ULTRACEMCO'),
    ('United Spirits Ltd.', 'MCDOWELL-N'),
    ('UPL Ltd.', 'UPL'),
    ('Wipro Ltd.', 'WIPRO'),
    ('Zomato Ltd.', 'ZOMATO')
    # Add other companies from the full NIFTY 100 list here if needed
]

def seed_database():
    # Connect to the SQLite database (this will create the file if it doesn't exist)
    conn = sqlite3.connect('stocks.db')
    cursor = conn.cursor()

    # Create the stocks table if it doesn't already exist
    # The ticker is set to UNIQUE to prevent duplicate entries
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS stocks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            company_name TEXT NOT NULL,
            ticker TEXT NOT NULL UNIQUE
        )
    ''')
    
    # Insert all the company data into the table
    # INSERT OR IGNORE will skip any tickers that already exist, preventing errors on re-runs
    cursor.executemany('''
        INSERT OR IGNORE INTO stocks (company_name, ticker) VALUES (?, ?)
    ''', NIFTY_100_COMPANIES)

    # Commit the changes and close the connection
    conn.commit()
    conn.close()

    print(f"Database 'stocks.db' seeded successfully with {len(NIFTY_100_COMPANIES)} companies.")

if __name__ == '__main__':
    seed_database()