# React Airline - Visa Services Platform

A comprehensive React-based visa services platform that provides users with professional visa consultation and processing services. The application features a modern, responsive design with full-stack functionality including user authentication, service management, booking system, and integrated payment processing.

## Features

### User Features
- **User Registration & Authentication**: Secure signup/login with email verification
- **Service Discovery**: Browse available visa services with detailed information
- **Online Booking**: Seamless booking experience with service selection
- **Payment Integration**: Razorpay integration for secure online payments
- **Responsive Design**: Fully responsive design for mobile and desktop

### Admin Features
- **Service Management**: Add services with images
- **Image Upload**: Upload service images with validation

### Technical Features
- **Modern React Architecture**: Built with React 19 and React Router v7
- **Backend API**: Express.js REST API with MySQL database
- **Real-time Updates**: Live notifications for booking confirmations
- **Email Integration**: Automated email notifications for bookings
- **Security**: Password hashing with bcrypt, JWT authentication
- **File Upload**: Secure image upload with validation and optimization

## Tech Stack

### Frontend
- **React 19.1.0** - Modern React framework
- **React Router 7.7.0** - Client-side routing
- **Axios** - HTTP client for API calls
- **SweetAlert2** - Beautiful alerts and confirmations
- **CSS3 & Bootstrap** - Responsive styling

### Backend
- **Express.js 5.1.0** - REST API framework
- **MySQL** - Relational database
- **Multer** - File upload handling
- **bcrypt** - Password encryption
- **Nodemailer** - Email service integration
- **Razorpay** - Payment gateway integration

### Development Tools
- **Nodemon** - Development server with auto-restart
- **React Scripts** - Build and development tools
- **ESLint** - Code linting
- **Environment Variables** - Configuration management



### Prerequisites
- Node.js (v16 or higher)
- MySQL Server
- npm or yarn package manager

### Installation

1. **Install dependencies**
```bash
npm install
```

2. **Database Setup**
- Create MySQL database named `react-airline`
- Import the database schema:
```bash
mysql -u root -p react-airline < react-airline.sql
```

4. **Environment Configuration**
Edit the `.env` file in the root directory:
```env
# Email Configuration
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# Razorpay Configuration
REACT_APP_RAZORPAY_KEY=your-razorpay-key

# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=react-airline
```

5. **Start the development servers**

**Backend server:**
```bash
npm run server
# Server runs on http://localhost:3000
```

**Frontend development:**
```bash
npm start
# Application runs on http://localhost:3001
```

## 🔐 Default Admin Account

**Admin Login Credentials:**
- **Email:** admin@react-airline.com
- **Password:** admin123

## 📋 API Endpoints

### Authentication
- `POST /api/register` - User registration
- `POST /api/login` - User login
- `POST /api/forgot-password` - Password reset
- `POST /api/reset-password` - Reset password with OTP

### Services
- `GET /api/services` - Get all services
- `POST /api/services` - Add new service (Admin only)
- `PUT /api/services/:id` - Update service (Admin only)
- `DELETE /api/services/:id` - Delete service (Admin only)

### Bookings
- `GET /api/bookings` - Get user bookings
- `POST /api/save_booking` - Create new booking
- `GET /api/admin/bookings` - Get all bookings (Admin only)

### Payment
- `POST /api/create-payment` - Create Razorpay order
- `POST /api/verify-payment` - Verify payment status


## 🔧 Development Commands

```bash
# Install dependencies
npm install

# Start development server
npm start

# Start backend server
npm run server

# Build for production
npm run build

# Run tests
npm test
```



## 🔍 Database Schema

### Users Table
- `id` - Primary key
- `name` - User's first name
- `fname` - User's last name
- `email` - Unique email address
- `mobile` - Phone number
- `password` - Hashed password
- `role` - User role (user/admin)
- `otp` - One-time password for reset
- `otp_expires` - OTP expiration time

### Services Table
- `id` - Primary key
- `service_name` - Service title
- `description` - Detailed description
- `city` - Service location
- `service_image` - Image URL/path
- `service_price` - Service cost

### Bookings Table
- `bID` - Booking ID
- `serviceID` - Foreign key to services
- `booking_price` - Paid amount
- `user_id` - Foreign key to users
- `booking_date` - Booking date
- `created_at` - Timestamp

## 🛡️ Security Features

- **Password Hashing**: bcrypt for secure password storage
- **Input Validation**: Server-side validation for all inputs
- **SQL Injection Prevention**: Parameterized queries
- **File Upload Security**: Image type and size validation
- **CORS Configuration**: Cross-origin request handling
- **Email Verification**: OTP-based password recovery



