# Database Schema for Camp Registration

## Supabase Tables

### Table: `users`

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Table: `registrations`

The following table structure is expected in your Supabase database:

```sql
CREATE TABLE registrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  camp TEXT NOT NULL,
  entries INTEGER NOT NULL,
  amount INTEGER NOT NULL, -- Amount in paise (₹1 = 100 paise)
  paid BOOLEAN DEFAULT FALSE,
  user_name TEXT,
  user_email TEXT,
  user_phone TEXT,
  entry_details JSONB, -- Store individual entry details (name, email for each entry)
  payment_id TEXT, -- Razorpay payment ID
  order_id TEXT, -- Razorpay order ID
  payment_signature TEXT, -- Razorpay signature
  payment_completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Users Table Field Descriptions:

- `id`: Unique identifier for each user (UUID)
- `name`: Full name of the user
- `email`: Email address (unique, used for authentication)
- `password`: User password (stored as plain text for simplicity - in production, use hashed passwords)
- `created_at`: Account creation timestamp
- `updated_at`: Last update timestamp

### Registrations Table Field Descriptions:

- `id`: Unique identifier for each registration (UUID)
- `user_id`: User identifier (email in this implementation)
- `camp`: Camp name (e.g., "Summer Camp 2024")
- `entries`: Number of entries purchased
- `amount`: Total amount in paise (₹10 per entry * entries * 100)
- `paid`: Payment status (false initially, true after successful payment)
- `user_name`: Full name of the registrant
- `user_email`: Email address of the registrant
- `user_phone`: Phone number of the registrant
- `entry_details`: JSON object containing individual entry details (array of objects with name and email for each entry)
  Example: `[{"id": "1", "name": "John Doe", "email": "john@example.com"}, {"id": "2", "name": "Jane Doe", "email": "jane@example.com"}]`
- `payment_id`: Razorpay payment ID (stored after successful payment)
- `order_id`: Razorpay order ID (stored after successful payment)
- `payment_signature`: Razorpay signature for verification (stored after successful payment)
- `payment_completed_at`: Timestamp when payment was completed
- `created_at`: Registration creation timestamp
- `updated_at`: Last update timestamp

### Indexes (Optional but recommended):

```sql
-- Users table indexes
CREATE INDEX idx_users_email ON users(email);

-- Registrations table indexes
CREATE INDEX idx_registrations_user_id ON registrations(user_id);
CREATE INDEX idx_registrations_payment_id ON registrations(payment_id);
CREATE INDEX idx_registrations_paid ON registrations(paid);
```
