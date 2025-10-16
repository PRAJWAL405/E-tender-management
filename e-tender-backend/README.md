# E-Tender Backend API

A Node.js/Express backend API for the E-Tender system with MySQL database.

## Features

- **User Authentication**: JWT-based authentication with registration and login
- **Tender Management**: Create, read, update, delete tenders
- **Bid Management**: Place, update, and manage bids on tenders
- **Security**: Password hashing, JWT tokens, rate limiting, CORS
- **Validation**: Input validation using express-validator
- **Error Handling**: Comprehensive error handling middleware

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MySQL
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs
- **Validation**: express-validator
- **Security**: Helmet, CORS, Rate Limiting

## Prerequisites

- Node.js (v14 or higher)
- MySQL Server
- npm or yarn

## Installation

1. **Clone and navigate to backend directory:**
   ```bash
   cd e-tender-backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up MySQL database:**
   - Create a MySQL database
   - Run the SQL schema from `database_schema.sql`

4. **Configure environment variables:**
   - Copy `.env` file and update the values:
   ```env
   DB_HOST=localhost
   DB_USER=your_mysql_username
   DB_PASSWORD=your_mysql_password
   DB_NAME=e_tender_db
   JWT_SECRET=your_super_secret_jwt_key
   PORT=5000
   ```

5. **Start the server:**
   ```bash
   # Development mode
   npm run dev

   # Production mode
   npm start
   ```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile

### Tenders
- `GET /api/tenders` - Get all tenders
- `GET /api/tenders/:id` - Get single tender
- `POST /api/tenders` - Create new tender
- `PUT /api/tenders/:id` - Update tender
- `DELETE /api/tenders/:id` - Delete tender
- `GET /api/tenders/:id/bids` - Get bids for a tender

### Bids
- `GET /api/bids` - Get all bids
- `GET /api/bids/:id` - Get single bid
- `POST /api/bids` - Place new bid
- `PUT /api/bids/:id` - Update bid
- `DELETE /api/bids/:id` - Delete bid
- `GET /api/bids/user/my-bids` - Get user's bids

## Database Schema

### Users Table
```sql
- id (INT, Primary Key)
- email (VARCHAR(255), Unique)
- password (VARCHAR(255))
- name (VARCHAR(255))
- role (ENUM: 'user', 'admin')
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

### Tenders Table
```sql
- id (INT, Primary Key)
- title (VARCHAR(255))
- description (TEXT)
- closing_date (DATE)
- created_by (INT, Foreign Key -> users.id)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

### Bids Table
```sql
- id (INT, Primary Key)
- tender_id (INT, Foreign Key -> tenders.id)
- bidder_id (INT, Foreign Key -> users.id)
- amount (DECIMAL(10,2))
- description (TEXT)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

## Security Features

- **Password Hashing**: bcryptjs with salt rounds
- **JWT Authentication**: Secure token-based auth
- **Rate Limiting**: Prevents brute force attacks
- **CORS**: Configured for frontend origin
- **Helmet**: Security headers
- **Input Validation**: Comprehensive validation
- **SQL Injection Protection**: Parameterized queries

## Development

- **Hot Reload**: Uses nodemon for development
- **Error Logging**: Console logging for debugging
- **Environment Config**: Separate configs for dev/prod

## Deployment

1. Set `NODE_ENV=production` in environment
2. Update `.env` with production database credentials
3. Use a process manager like PM2
4. Set up reverse proxy (nginx) for production

## Sample API Usage

### Register User
```bash
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe"
}
```

### Login
```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

### Create Tender (requires auth token)
```bash
POST /api/tenders
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "title": "Office Supplies",
  "description": "Supply office stationery",
  "closingDate": "2024-12-31"
}
```

### Place Bid (requires auth token)
```bash
POST /api/bids
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "tenderId": 1,
  "amount": 5000.00,
  "description": "Complete office supplies package"
}
```

## License

ISC
