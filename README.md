# E-Tender Management System

A full-stack web application for managing tenders and bids, built with React (frontend) and Node.js/Express (backend) with MySQL database.

## 🚀 Features

- **User Authentication**: Registration and login with JWT tokens
- **Tender Management**: Create, view, and manage tenders
- **Bid Management**: Submit and track bids on tenders
- **Responsive Design**: Modern UI with mobile-friendly interface
- **Role-based Access**: User and admin roles
- **Real-time Updates**: Live tender and bid status

## 🛠️ Tech Stack

### Frontend
- React 18.2.0
- React Router DOM 7.9.3
- Axios for API calls
- CSS3 for styling

### Backend
- Node.js with Express.js
- MySQL database
- JWT authentication
- bcryptjs for password hashing
- express-validator for input validation

## 📋 Prerequisites

- Node.js (v16 or higher)
- MySQL Server
- npm or yarn

## 🔧 Installation & Setup

### 1. Clone the repository
```bash
git clone https://github.com/PRAJWAL405/E-tender-management.git
cd e-tender-management
```

### 2. Backend Setup
```bash
cd e-tender-backend
npm install

# Create MySQL database
mysql -u root -p < database_schema.sql

# Start the backend server
npm start
```

### 3. Frontend Setup
```bash
cd my-app
npm install

# Start the React app
npm start
```

## ⚙️ Configuration

### Backend Environment Variables (.env)
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=e_tender_db
DB_PORT=3306
JWT_SECRET=your_secret_key_here
JWT_EXPIRE=7d
PORT=5000
FRONTEND_URL=http://localhost:3000
NODE_ENV=development
```

## 🚀 Usage

1. **Access the application** at `http://localhost:3000`
2. **Register** a new account or **login** with existing credentials
3. **Create tenders** (admin users) or **view available tenders**
4. **Submit bids** on active tenders
5. **Track bid status** and tender information

### Default Test Account
- **Email**: admin@example.com
- **Password**: password

## 📁 Project Structure

```
e-tender-management/
├── my-app/                    # React Frontend
│   ├── src/
│   │   ├── components/        # Reusable components
│   │   ├── pages/            # Page components
│   │   ├── styles/           # CSS styles
│   │   ├── api.js            # API configuration
│   │   └── App.js            # Main app component
│   └── package.json
├── e-tender-backend/          # Node.js Backend
│   ├── config/
│   │   └── database.js       # Database configuration
│   ├── middleware/
│   │   ├── auth.js           # Authentication middleware
│   │   └── errorHandler.js   # Error handling
│   ├── routes/
│   │   ├── auth.js           # Authentication routes
│   │   ├── tenders.js        # Tender management routes
│   │   └── bids.js           # Bid management routes
│   ├── database_schema.sql   # Database schema
│   ├── server.js             # Main server file
│   └── package.json
├── .gitignore
└── README.md
```

## 🔗 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile

### Tenders
- `GET /api/tenders` - Get all tenders
- `POST /api/tenders` - Create new tender
- `GET /api/tenders/:id` - Get tender by ID
- `PUT /api/tenders/:id` - Update tender
- `DELETE /api/tenders/:id` - Delete tender

### Bids
- `GET /api/bids?tenderId=:id` - Get bids for tender
- `POST /api/bids` - Submit new bid
- `GET /api/bids/:id` - Get bid by ID
- `PUT /api/bids/:id` - Update bid
- `DELETE /api/bids/:id` - Delete bid

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📧 Contact

Project Link: [https://github.com/PRAJWAL405/E-tender-management](https://github.com/PRAJWAL405/E-tender-management)

---

**Note**: Make sure to update the `.env` file with your actual database credentials before running the application.
