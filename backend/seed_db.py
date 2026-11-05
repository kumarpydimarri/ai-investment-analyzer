"""
Script to populate MongoDB with initial asset data
Run this once to seed the database with sample assets.
"""
from database import insert_asset

sample_assets = [
    {"symbol": "AAPL", "name": "Apple Inc.", "type": "stock", "sector": "Technology",
     "price": 182.52, "change": 1.24, "change_pct": 0.68, "market_cap": "2.84T",
     "volume": "54.2M", "pe": 28.5, "description": "Leading consumer electronics & software company"},
    {"symbol": "GOOGL", "name": "Alphabet Inc.", "type": "stock", "sector": "Technology",
     "price": 140.93, "change": -0.87, "change_pct": -0.61, "market_cap": "1.78T",
     "volume": "24.1M", "pe": 24.2, "description": "Global leader in search, cloud, and AI"},
    {"symbol": "MSFT", "name": "Microsoft Corp.", "type": "stock", "sector": "Technology",
     "price": 415.32, "change": 3.21, "change_pct": 0.78, "market_cap": "3.09T",
     "volume": "18.7M", "pe": 35.1, "description": "Cloud computing, software, and AI powerhouse"},
    {"symbol": "TSLA", "name": "Tesla Inc.", "type": "stock", "sector": "Automotive/EV",
     "price": 202.64, "change": -4.12, "change_pct": -1.99, "market_cap": "645B",
     "volume": "112.3M", "pe": 50.2, "description": "Electric vehicles and clean energy pioneer"},
    {"symbol": "NVDA", "name": "NVIDIA Corp.", "type": "stock", "sector": "Semiconductors",
     "price": 875.40, "change": 22.18, "change_pct": 2.60, "market_cap": "2.16T",
     "volume": "42.8M", "pe": 65.8, "description": "GPU leader powering AI revolution"},
    {"symbol": "AMZN", "name": "Amazon.com Inc.", "type": "stock", "sector": "E-Commerce/Cloud",
     "price": 178.25, "change": 1.85, "change_pct": 1.05, "market_cap": "1.86T",
     "volume": "35.4M", "pe": 48.3, "description": "World's largest e-commerce and cloud platform"},
    {"symbol": "META", "name": "Meta Platforms", "type": "stock", "sector": "Social Media",
     "price": 505.83, "change": 8.42, "change_pct": 1.69, "market_cap": "1.29T",
     "volume": "21.6M", "pe": 29.7, "description": "Social media conglomerate with AR/VR ambitions"},
    {"symbol": "BTC", "name": "Bitcoin", "type": "crypto", "sector": "Cryptocurrency",
     "price": 67843.20, "change": 1243.50, "change_pct": 1.87, "market_cap": "1.34T",
     "volume": "28.4B", "pe": None, "description": "Original and largest cryptocurrency by market cap"},
    {"symbol": "ETH", "name": "Ethereum", "type": "crypto", "sector": "Cryptocurrency",
     "price": 3521.60, "change": -87.30, "change_pct": -2.42, "market_cap": "423B",
     "volume": "15.2B", "pe": None, "description": "Smart contract platform powering DeFi & NFTs"},
    {"symbol": "SOL", "name": "Solana", "type": "crypto", "sector": "Cryptocurrency",
     "price": 172.84, "change": 5.63, "change_pct": 3.37, "market_cap": "78.6B",
     "volume": "3.8B", "pe": None, "description": "High-performance blockchain for DeFi and Web3"},
]

if __name__ == "__main__":
    for asset in sample_assets:
        try:
            result = insert_asset(asset)
            print(f"Inserted {asset['symbol']}: {result.inserted_id}")
        except Exception as e:
            print(f"Error inserting {asset['symbol']}: {e}")