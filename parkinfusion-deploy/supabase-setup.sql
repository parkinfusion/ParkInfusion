-- Enable RLS (Row Level Security)
ALTER TABLE auth.users ENABLE ROW LEVEL SECURITY;

-- Create products table
CREATE TABLE products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  stock INTEGER NOT NULL DEFAULT 0,
  unit TEXT NOT NULL,
  low_stock_threshold INTEGER NOT NULL DEFAULT 10,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create therapy_logs table
CREATE TABLE therapy_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  therapy_type TEXT NOT NULL,
  duration INTEGER NOT NULL,
  notes TEXT,
  date DATE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on tables
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE therapy_logs ENABLE ROW LEVEL SECURITY;

-- Create policies for products (shared data - all authenticated users can access)
CREATE POLICY "Users can view all products" ON products
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Users can insert products" ON products
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Users can update products" ON products
  FOR UPDATE USING (auth.role() = 'authenticated');

CREATE POLICY "Users can delete products" ON products
  FOR DELETE USING (auth.role() = 'authenticated');

-- Create policies for therapy_logs (shared data - all authenticated users can access)
CREATE POLICY "Users can view all therapy logs" ON therapy_logs
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Users can insert therapy logs" ON therapy_logs
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Users can update therapy logs" ON therapy_logs
  FOR UPDATE USING (auth.role() = 'authenticated');

CREATE POLICY "Users can delete therapy logs" ON therapy_logs
  FOR DELETE USING (auth.role() = 'authenticated');

-- Insert demo data
INSERT INTO products (name, stock, unit, low_stock_threshold, user_id) VALUES
  ('Levodopa/Carbidopa', 45, 'compresse', 10, '00000000-0000-0000-0000-000000000000'),
  ('Pramipexolo', 8, 'compresse', 15, '00000000-0000-0000-0000-000000000000'),
  ('Rasagilina', 22, 'compresse', 10, '00000000-0000-0000-0000-000000000000'),
  ('Entacapone', 18, 'compresse', 12, '00000000-0000-0000-0000-000000000000');

INSERT INTO therapy_logs (therapy_type, duration, notes, date, user_id) VALUES
  ('Fisioterapia', 45, 'Esercizi di equilibrio e coordinazione', CURRENT_DATE, '00000000-0000-0000-0000-000000000000'),
  ('Logopedia', 30, 'Esercizi di articolazione', CURRENT_DATE - INTERVAL '1 day', '00000000-0000-0000-0000-000000000000'),
  ('Terapia Occupazionale', 60, 'Attività quotidiane', CURRENT_DATE - INTERVAL '2 days', '00000000-0000-0000-0000-000000000000');