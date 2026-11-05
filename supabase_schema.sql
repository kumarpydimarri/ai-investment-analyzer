-- ============================================================
-- AI Investment Risk Analyzer — Supabase Schema
-- Run this in your Supabase SQL Editor
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ── Profiles ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE,
  full_name TEXT,
  avatar_url TEXT,
  risk_tolerance TEXT DEFAULT 'moderate' CHECK (risk_tolerance IN ('conservative', 'moderate', 'aggressive')),
  portfolio_value DECIMAL(15,2) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, username, full_name)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'username',
    NEW.raw_user_meta_data->>'full_name'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ── Search History ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS search_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  query TEXT NOT NULL,
  symbol TEXT,
  result JSONB,
  action TEXT,
  risk_score INTEGER,
  sentiment TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_search_history_user ON search_history(user_id);
CREATE INDEX idx_search_history_symbol ON search_history(symbol);

-- ── Investments / Watchlist ─────────────────────────────────
CREATE TABLE IF NOT EXISTS investments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  symbol TEXT NOT NULL,
  name TEXT,
  type TEXT CHECK (type IN ('stock', 'crypto')),
  amount DECIMAL(15,2),
  purchase_price DECIMAL(15,6),
  current_price DECIMAL(15,6),
  period TEXT,
  tolerance TEXT,
  risk_score INTEGER,
  notes TEXT,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'closed', 'watchlist')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_investments_user ON investments(user_id);
CREATE INDEX idx_investments_symbol ON investments(symbol);

-- ── Risk Calculations Cache ─────────────────────────────────
CREATE TABLE IF NOT EXISTS risk_calculations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  symbol TEXT NOT NULL,
  amount DECIMAL(15,2),
  period TEXT,
  tolerance TEXT,
  risk_score INTEGER,
  recommendation TEXT,
  action TEXT,
  full_result JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Row Level Security ──────────────────────────────────────
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE search_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE investments ENABLE ROW LEVEL SECURITY;
ALTER TABLE risk_calculations ENABLE ROW LEVEL SECURITY;

-- Profiles: users can only read/write their own
CREATE POLICY "Users own profile" ON profiles
  FOR ALL USING (auth.uid() = id);

-- Search history: users own their history
CREATE POLICY "Users own search history" ON search_history
  FOR ALL USING (auth.uid() = user_id);

-- Investments: users own their investments
CREATE POLICY "Users own investments" ON investments
  FOR ALL USING (auth.uid() = user_id);

-- Risk calculations: users own their calculations
CREATE POLICY "Users own risk calcs" ON risk_calculations
  FOR ALL USING (auth.uid() = user_id);

-- ── Real-time subscriptions ─────────────────────────────────
-- Enable real-time for these tables in Supabase Dashboard:
-- Table Editor → search_history → Enable Realtime
-- Table Editor → investments → Enable Realtime

-- ── Sample insert for testing ───────────────────────────────
-- (Optional: run after auth signup)
-- INSERT INTO search_history (user_id, query, symbol, action, risk_score, sentiment)
-- VALUES ('your-user-uuid', 'AAPL', 'AAPL', 'ANALYZED', 28, 'Bullish');
