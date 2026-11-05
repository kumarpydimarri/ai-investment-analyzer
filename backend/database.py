"""
MongoDB Database Connection and Operations
"""
import os
from pymongo import MongoClient
from dotenv import load_dotenv

load_dotenv()

# MongoDB connection
MONGODB_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017/ai_investment_analyzer")
client = MongoClient(MONGODB_URI)
db = client.get_database()

# Collections
assets_collection = db.assets
users_collection = db.users  # For future use if needed

def get_assets():
    """Get all assets from MongoDB"""
    return list(assets_collection.find({}, {"_id": 0}))

def get_asset_by_symbol(symbol):
    """Get a specific asset by symbol"""
    return assets_collection.find_one({"symbol": symbol}, {"_id": 0})

def insert_asset(asset_data):
    """Insert a new asset"""
    return assets_collection.insert_one(asset_data)

def update_asset(symbol, update_data):
    """Update an asset by symbol"""
    return assets_collection.update_one({"symbol": symbol}, {"$set": update_data})

def delete_asset(symbol):
    """Delete an asset by symbol"""
    return assets_collection.delete_one({"symbol": symbol})