-- Create users table for authentication
-- Run this in your Supabase SQL Editor

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster email lookups
CREATE INDEX idx_users_email ON users(email);

-- Insert a test user (optional - for testing)
INSERT INTO users (name, email, password) VALUES 
('Test User', 'test@example.com', 'password123');

-- Verify the table was created
SELECT * FROM users;
