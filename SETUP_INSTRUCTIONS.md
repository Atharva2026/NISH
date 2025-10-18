# Camp Registration Setup Instructions

## Fixed Issues

✅ **Fixed API Route Naming**: Renamed `razirpay` to `razorpay` to match the frontend calls
✅ **Added Complete Payment Flow**: Registration is now saved to database before payment
✅ **Implemented Payment Verification**: Payment signature is verified and registration is updated after successful payment
✅ **Enhanced Error Handling**: Added proper error handling and validation
✅ **Improved UI**: Added user details form with better styling

## Setup Steps

### 1. Environment Variables
Make sure your `.env` file contains all required variables:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Razorpay Configuration
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
NEXT_PUBLIC_RAZORPAY_KEY_ID=your_razorpay_key_id
```

### 2. Database Setup
Create both tables in your Supabase database:

**Option A: Using SQL Editor (Recommended)**
1. Go to Supabase Dashboard → SQL Editor
2. Run the SQL commands from `CREATE_USERS_TABLE.sql` to create the users table
3. Run the SQL commands from `DATABASE_SCHEMA.md` to create the registrations table
4. Add the `entry_details` column to registrations table if not already present

**Option B: Using Table Editor**
1. Create `users` table with columns: id (UUID), name (TEXT), email (TEXT, UNIQUE), password (TEXT), created_at, updated_at
2. Create `registrations` table with columns as specified in `DATABASE_SCHEMA.md`

### 3. Install Dependencies
```bash
npm install
```

### 4. Run Development Server
```bash
npm run dev
```

## Payment Flow

1. **User fills registration form** with personal details (name, email, phone)
2. **User adds entries** using the "Add Entry" button - each entry has a name and email field
3. **Email fields auto-populate** with the logged-in user's email as default
4. **Registration record created** in database with `paid: false` and entry details stored as JSON
5. **Razorpay order created** using the API with total amount (₹10 × number of entries)
6. **Payment modal opens** with Razorpay checkout
7. **After successful payment**, payment details are verified
8. **Registration updated** with payment information and `paid: true`

## Entry System Features

- **Dynamic Entry Addition**: Users can add multiple entries using the "Add Entry" button
- **Individual Entry Details**: Each entry has its own name and email field
- **Auto-populated Email**: New entries default to the logged-in user's email
- **Entry Management**: Users can remove entries (minimum 1 entry required)
- **Real-time Total**: Amount updates automatically based on number of entries
- **Validation**: All entry details must be filled before payment

## API Endpoints

- `POST /api/register` - Creates a new registration record
- `POST /api/razorpay` - Creates a Razorpay payment order
- `POST /api/verify-payment` - Verifies payment and updates registration
- `GET /api/registrations?userEmail=...` - Fetches all registrations for a user

## Top Navigation & Authentication

✅ **Top Navigation Bar**: Always visible navigation with auth status
✅ **Authentication Status**: Shows signed-in user email with green indicator
✅ **Sign In/Out**: Quick access to authentication from any page
✅ **Direct Registration Access**: View registrations automatically loads for signed-in users

## View Registrations Feature

✅ **Added Registration History**: Users can now view all their past registrations
✅ **Entry Details Display**: Shows individual entry information (name, email for each entry)
✅ **Payment Status**: Displays payment status and details
✅ **Smart Authentication**: Automatically shows registrations for signed-in users

### Features:
- **Registration History**: View all past registrations with details
- **Entry Information**: See individual entries with names and emails
- **Payment Details**: View payment status, IDs, and completion dates
- **Email-based Access**: Enter email to view registrations (or auto-loads from previous sessions)
- **Responsive Design**: Works on all devices

## Testing

1. Navigate to `http://localhost:3000/register`
2. Fill in the registration form
3. Add multiple entries using "Add Entry" button
4. Click "Pay Now"
5. Use Razorpay test credentials for payment
6. After successful payment, choose to view registrations
7. Navigate to `/registrations` to see all your registrations
8. Check the database to confirm registration and payment details are saved

## Security Notes

- Payment signatures are verified using HMAC-SHA256
- All API routes include proper error handling
- Environment variables are properly secured
- Database operations use Supabase admin client for server-side operations
