require('dotenv').config();
const express = require("express");
const mysql = require('mysql');
const cors = require("cors");
const bcrypt = require('bcrypt');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const nodemailer = require('nodemailer');
const app = express();

// CORS middleware at the very top (before everything else)
app.use(cors({
    origin: [
        'http://localhost:3000',
        'http://localhost:3001',
        'http://localhost:5000' // <-- add this line
    ],
    credentials: true
}));

// Log all requests for debugging
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
    next();
});

// Middleware
app.use(express.json());

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'public', 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// Database connection (use pool instead of single connection)
const pool = mysql.createPool({
    host: "localhost",
    user: "root",
    password: "",
    database: "react-airline",
    connectionLimit: 10
});

// Test pool connection at startup
pool.getConnection((err, connection) => {
    if (err) {
        console.error("Database connection failed:", err);
        process.exit(1);
    }
    console.log("Connected to react-airline database (pool)");
    connection.release();
});

// FIXED: Email configuration with proper Gmail settings
const transporter = nodemailer.createTransport({
    service: 'gmail',
    host: 'smtp.gmail.com',
    port: 587,
    secure: false, // Use TLS
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    },
    tls: {
        rejectUnauthorized: false
    }
});

// Alternative configuration if above doesn't work
const alternativeTransporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true, // Use SSL
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    },
    tls: {
        rejectUnauthorized: false
    }
});

// Test transporter connection
transporter.verify(function(error, success) {
    if (error) {
        console.log('Transporter verification failed:', error);
        console.log('Trying alternative configuration...');
        
        alternativeTransporter.verify(function(error, success) {
            if (error) {
                console.log('Alternative transporter also failed:', error);
            } else {
                console.log('Alternative transporter is ready to send emails');
            }
        });
    } else {
        console.log('Transporter is ready to send emails');
    }
});

// FIXED: Async function with proper error handling and fallback
async function sendMail(to, sub, msg) {
    try {
        // Try primary transporter first
        const info = await transporter.sendMail({
            from: `"Visa Services" <${process.env.EMAIL_USER}>`, // sender address
            to: to,
            subject: sub,
            html: msg
        });
        console.log('Email sent successfully:', info.messageId);
        return { success: true, messageId: info.messageId };
    } catch (error) {
        console.error('Primary transporter failed:', error.message);
        
        // Try alternative transporter
        try {
            const info = await alternativeTransporter.sendMail({
                from: `"Visa Services" <${process.env.EMAIL_USER}>`,

                to: to,
                subject: sub,
                html: msg
            });
            console.log('Email sent successfully with alternative transporter:', info.messageId);
            return { success: true, messageId: info.messageId };
        } catch (altError) {
            console.error('Both transporters failed:', altError.message);
            return { success: false, error: altError.message };
        }
    }
}

// ADDED: Test email endpoint for debugging
app.post("/api/test-email", async (req, res) => {
    const { email } = req.body;
    
    if (!email) {
        return res.status(400).json({ message: "Email is required" });
    }
    
    const testMsg = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #3b82f6;">🧪 Test Email</h2>
            <p>This is a test email to verify email configuration.</p>
            <p>Time: ${new Date().toLocaleString()}</p>
        </div>
    `;
    
    const result = await sendMail(email, "Test Email - Visa Services", testMsg);
    
    if (result.success) {
        res.json({ success: true, message: "Test email sent successfully" });
    } else {
        res.status(500).json({ success: false, message: "Failed to send test email", error: result.error });
    }
});

// Test endpoint
app.get("/api/test", (req, res) => {
    pool.query("SELECT 1 as test", (err, result) => {
        if (err) {
            res.status(500).json({ error: "Database connection failed", details: err.message });
        } else {
            res.json({ success: true, message: "Database connection OK", result: result });
        }
    });
});

// Check if email exists
app.post("/api/checkemail", (req, res) => {
    const { email } = req.body;
    
    if (!email) {
        return res.status(400).json({ message: "Email is required" });
    }

    const query = "SELECT id, name, fname, email, mobile, password, role FROM user WHERE email = ?";
    
    pool.query(query, [email], (err, result) => {
        if (err) {
            console.error("Database error:", err);
            return res.status(500).json({ message: "Database error" });
        }
        
        if (result.length > 0) {
            res.json({ message: "Email exists" });
        } else {
            res.json({ message: "Email available" });
        }
    });
});

// FIXED: User registration with async email sending
app.post("/api/register", async (req, res) => {
    const { name, fname, email, number, password } = req.body;
    // Validation
    if (!name || !fname || !email || !number || !password) {
        return res.status(400).json({ 
            success: false, 
            message: "All fields are required" 
        });
    }
    // Email format validation
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(email)) {
        return res.status(400).json({ 
            success: false, 
            message: "Invalid email format" 
        });
    }
    // Mobile validation (10 digits)
    const mobileRegex = /^[0-9]{10}$/;
    if (!mobileRegex.test(number)) {
        return res.status(400).json({ 
            success: false, 
            message: "Mobile number must be 10 digits" 
        });
    }
    // Password length validation
    if (password.length < 6) {
        return res.status(400).json({ 
            success: false, 
            message: "Password must be at least 6 characters long" 
        });
    }
    try {
        // Check if email already exists
        const checkEmailQuery = "SELECT * FROM user WHERE email = ?";
        pool.query(checkEmailQuery, [email], async (err, result) => {
            if (err) {
                console.error("Database error:", err);
                return res.status(500).json({ 
                    success: false, 
                    message: "Database error" 
                });
            }
            if (result.length > 0) {
                return res.status(400).json({ 
                    success: false, 
                    message: "Email already exists" 
                });
            }
            // Insert new user 
            const insertQuery = "INSERT INTO user (name, fname, email, mobile, password, role) VALUES (?, ?, ?, ?, ?, 'user')";
            pool.query(insertQuery, [name, fname, email, number, password], async (err, result) => {
                if (err) {
                    console.error("Insert error:", err);
                    return res.status(500).json({ 
                        success: false, 
                        message: "Registration failed" 
                    });
                }
                
                const userId = result.insertId;
                console.log(`New user registered: ID ${userId}, Email: ${email}`);
                
                // Send welcome email using async approach
                const welcomeMsg = `
                    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                        <h2 style="color: #3b82f6;">🎉 Welcome to Visa Services!</h2>
                        <p>Dear ${name} ${fname},</p>
                        <p>Thank you for registering with us! Your account has been successfully created.</p>
                        
                        <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
                            <h3 style="color: #333; margin-top: 0;">📋 Account Details:</h3>
                            <p><strong>Name:</strong> ${name} ${fname}</p>
                            <p><strong>Email:</strong> ${email}</p>
                            <p><strong>Phone:</strong> ${number}</p>
                            <p><strong>User ID:</strong> ${userId}</p>
                        </div>
                        
                        <p>Best regards,<br>Visa Services Team</p>
                    </div>
                `;
                
                // Don't wait for email to complete registration response
                sendMail(email, "Welcome to Visa Services - Registration Successful", welcomeMsg)
                    .then(result => {
                        if (result.success) {
                            console.log(`Welcome email sent to ${email}`);
                        } else {
                            console.error(`Failed to send welcome email to ${email}:`, result.error);
                        }
                    });
                
                res.json({ 
                    success: true, 
                    message: "Registration successful",
                    userId: userId
                });
            });
        });
    } catch (error) {
        console.error("Registration error:", error);
        res.status(500).json({ 
            success: false, 
            message: "Registration failed" 
        });
    }
});

// FIXED: User login with async email sending
app.post("/api/login", (req, res) => {
    const { email, password } = req.body;
    // Validation
    if (!email || !password) {
        return res.status(400).json({ 
            success: false, 
            message: "Email and password are required" 
        });
    }
    const query = "SELECT id, name, fname, email, mobile, password, role FROM user WHERE email = ?";
    pool.query(query, [email], (err, result) => {
        if (err) {
            console.error("Database error:", err);
            return res.status(500).json({ 
                success: false, 
                message: "Database error" 
            });
        }
        if (result.length === 0) {
            return res.status(401).json({ 
                success: false, 
                message: "Invalid email or password" 
            });
        }
        const user = result[0];
        // Compare password directly (no hashing)
        if (password === user.password) {
            const { password: _, ...userWithoutPassword } = user;
            
            console.log(`User logged in: ID ${user.id}, Email: ${email}`);
            
            // Send login notification using async approach
            const loginMsg = `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #3b82f6;">🔐 Login Notification</h2>
                    <p>Dear ${user.name} ${user.fname},</p>
                    <p>You have successfully logged into your Visa Services account.</p>
                    
                    <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
                        <h3 style="color: #333; margin-top: 0;">📋 Login Details:</h3>
                        <p><strong>Time:</strong> ${new Date().toLocaleString()}</p>
                        <p><strong>Account:</strong> ${email}</p>
                    </div>
                    
                    <p>Best regards,<br>Visa Services Team</p>
                </div>
            `;
            
            // Don't wait for email to complete login response
            sendMail(email, "Login Notification - Visa Services", loginMsg)
                .then(result => {
                    if (result.success) {
                        console.log(`Login notification sent to ${email}`);
                    } else {
                        console.error(`Failed to send login notification to ${email}:`, result.error);
                    }
                });
            
            res.json({ 
                success: true, 
                message: "Login successful",
                user: userWithoutPassword
            });
        } else {
            res.status(401).json({ 
                success: false, 
                message: "Invalid email or password" 
            });
        }
    });
});

// Add this before your POST /api/login
app.get("/api/login", (req, res) => {
    res.status(405).json({ success: false, message: "Use POST for /api/login" });
});

// Get user profile (for session validation)
app.get("/api/profile/:userId", (req, res) => {
    const { userId } = req.params;
    
    const query = "SELECT id, name, email, number, role FROM user WHERE id = ?";
    
    pool.query(query, [userId], (err, result) => {
        if (err) {
            console.error("Database error:", err);
            return res.status(500).json({ 
                success: false, 
                message: "Database error" 
            });
        }
        
        if (result.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: "User not found" 
            });
        }
        
        res.json({ 
            success: true, 
            user: result[0] 
        });
    });
});



// Forgot password - send OTP
app.post("/api/forgot-password", (req, res) => {
    const { email } = req.body;
    
    if (!email) {
        return res.status(400).json({ 
            success: false, 
            message: "Email is required" 
        });
    }
    
    const query = "SELECT * FROM user WHERE email = ?";
    pool.query(query, [email], async (err, result) => {
        if (err) {
            console.error("Database error:", err);
            return res.status(500).json({ 
                success: false, 
                message: "Database error" 
            });
        }
        
        if (result.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: "Email not found" 
            });
        }
        
        // Generate 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
        
        // Update user with OTP
        const updateQuery = "UPDATE user SET otp = ?, otp_expires = ? WHERE email = ?";
        pool.query(updateQuery, [otp, otpExpires, email], async (err, result) => {
            if (err) {
                console.error("Database error:", err);
                return res.status(500).json({ 
                    success: false, 
                    message: "Failed to generate OTP" 
                });
            }
            
            // Send OTP email
            const otpMsg = `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #3b82f6;">🔐 Password Reset OTP</h2>
                    <p>Dear User,</p>
                    <p>You have requested to reset your password. Please use the following OTP:</p>
                    
                    <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center;">
                        <h3 style="color: #333; margin-top: 0; font-size: 24px; letter-spacing: 4px;">${otp}</h3>
                        <p style="color: #666; margin: 10px 0;">This OTP is valid for 10 minutes</p>
                    </div>
                    
                    <p>If you didn't request this, please ignore this email.</p>
                    <p>Best regards,<br>Visa Services Team</p>
                </div>
            `;
            
            const emailResult = await sendMail(email, "Password Reset OTP - Visa Services", otpMsg);
            
            if (emailResult.success) {
                res.json({ 
                    success: true, 
                    message: "OTP sent to email" 
                });
            } else {
                res.status(500).json({ 
                    success: false, 
                    message: "Failed to send OTP email" 
                });
            }
        });
    });
});

// Verify OTP
app.post("/api/verify-otp", (req, res) => {
    const { email, otp } = req.body;
    
    if (!email || !otp) {
        return res.status(400).json({ 
            success: false, 
            message: "Email and OTP are required" 
        });
    }
    
    const query = "SELECT * FROM user WHERE email = ? AND otp = ? AND otp_expires > NOW()";
    pool.query(query, [email, otp], (err, result) => {
        if (err) {
            console.error("Database error:", err);
            return res.status(500).json({ 
                success: false, 
                message: "Database error" 
            });
        }
        
        if (result.length === 0) {
            return res.status(400).json({ 
                success: false, 
                message: "Invalid or expired OTP" 
            });
        }
        
        res.json({ 
            success: true, 
            message: "OTP verified successfully" 
        });
    });
});

// Reset password
app.post("/api/reset-password", (req, res) => {
    const { email, otp, newPassword } = req.body;
    
    if (!email || !otp || !newPassword) {
        return res.status(400).json({ 
            success: false, 
            message: "Email, OTP, and new password are required" 
        });
    }
    
    if (newPassword.length < 6) {
        return res.status(400).json({ 
            success: false, 
            message: "Password must be at least 6 characters long" 
        });
    }
    
    // Verify OTP and update password
    const query = "SELECT * FROM user WHERE email = ? AND otp = ? AND otp_expires > NOW()";
    pool.query(query, [email, otp], (err, result) => {
        if (err) {
            console.error("Database error:", err);
            return res.status(500).json({ 
                success: false, 
                message: "Database error" 
            });
        }
        
        if (result.length === 0) {
            return res.status(400).json({ 
                success: false, 
                message: "Invalid or expired OTP" 
            });
        }
        
        // Update password and clear OTP
        const updateQuery = "UPDATE user SET password = ?, otp = NULL, otp_expires = NULL WHERE email = ?";
        pool.query(updateQuery, [newPassword, email], (err, result) => {
            if (err) {
                console.error("Database error:", err);
                return res.status(500).json({ 
                    success: false, 
                    message: "Failed to reset password" 
                });
            }
            
            res.json({ 
                success: true, 
                message: "Password reset successfully" 
            });
        });
    });
});

// Set up storage for uploaded files
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'public/uploads/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

// Serve static files from public directory
app.use(express.static(path.join(__dirname, 'public')));

// Serve static files from public/uploads with correct path
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

// Image upload endpoint
app.post('/api/upload', upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No file uploaded' });
  }
  res.json({ success: true, filePath: `/uploads/${req.file.filename}` });
});

// Add Service endpoint with file upload
app.post("/api/services", upload.single('service_image'), (req, res) => {
    const { service_name, description, city, service_price } = req.body;
    
    // Validation
    if (!service_name || !description || !city || !service_price) {
        return res.status(400).json({
            success: false,
            message: "All fields are required"
        });
    }

    if (!req.file) {
        return res.status(400).json({
            success: false,
            message: "Service image is required"
        });
    }

    const service_image = `/uploads/${req.file.filename}`;
    
    const insertQuery = "INSERT INTO services (service_name, description, city, service_image, service_price) VALUES (?, ?, ?, ?, ?)";
    
    pool.query(insertQuery, [service_name, description, city, service_image, service_price], (err, result) => {
        if (err) {
            console.error("Insert service error:", err);
            return res.status(500).json({
                success: false,
                message: "Failed to add service"
            });
        }
        
        res.json({
            success: true,
            message: "Service added successfully",
            serviceId: result.insertId
        });
    });
});

// Get all services (add more logging)
app.get("/api/services", (req, res) => {
  const query = "SELECT * FROM services";
  pool.query(query, (err, result) => {
    if (err) {
      console.error("Database error (services):", err);
      return res.status(500).json({
        success: false,
        message: "Database error"
      });
    }
    console.log("Services query result:", result);
    res.json({
      success: true,
      services: result
    });
  });
});

// TEMP: Add a test service (for debugging, remove after use)
app.post("/api/services/test-add", (req, res) => {
  const query = "INSERT INTO services (service_name, description, city, service_image, service_price) VALUES (?, ?, ?, ?, ?)";
  const values = [
    "Test Service",
    "This is a test service.",
    "Test City",
    "/uploads/test.jpg",
    1000
  ];
  pool.query(query, values, (err, result) => {
    if (err) {
      console.error("Insert test service error:", err);
      return res.status(500).json({ success: false, message: "Failed to add test service" });
    }
    res.json({ success: true, message: "Test service added", serviceId: result.insertId });
  });
});

// FIXED: Save booking with async email sending
app.post("/api/save_booking", (req, res) => {
    const { service_id, price, user_id, email, payment_id } = req.body;
    const booking_date = new Date().toISOString().slice(0, 10);

    console.log("Booking request received:", { service_id, price, user_id, email, payment_id });

    // Validate required fields
    if (!service_id || !price || !user_id || !email) {
        return res.status(400).json({ 
            success: false, 
            message: "Missing required booking information" 
        });
    }

    // Insert into bookings table with required fields: bID, serviceID, booking_price, user_id, booking_date
    const ins = "INSERT INTO bookings (serviceID, booking_price, user_id, booking_date) VALUES (?, ?, ?, ?)";

    pool.query(ins, [service_id, price, user_id, booking_date], (err, result) => {
        if (err) {
            console.error("Booking insert error:", err);
            res.status(500).json({ success: false, message: "Booking failed" });
        } else {
            const bookingId = result.insertId;
            console.log(`Booking saved successfully: ID ${bookingId}`);

            // Get service details for email
            const serviceQuery = "SELECT service_name, city FROM services WHERE id = ?";
            pool.query(serviceQuery, [service_id], (err, serviceResult) => {
                const serviceName = serviceResult && serviceResult.length > 0 ? serviceResult[0].service_name : 'Service';
                const serviceCity = serviceResult && serviceResult.length > 0 ? serviceResult[0].city : '';

                // Send confirmation email using async approach
                if (email) {
                    const bookingMsg = `
                        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                            <h2 style="color: #3b82f6;">🎉 Payment Successful - Booking Confirmed</h2>
                            <p>Dear Customer,</p>
                            <p>Thank you for your payment! Your service has been successfully booked.</p>
                            <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
                                <h3 style="color: #333; margin-top: 0;">📋 Booking Details:</h3>
                                <p><strong>Booking ID:</strong> ${bookingId}</p>
                                <p><strong>Service:</strong> ${serviceName}</p>
                                <p><strong>Location:</strong> ${serviceCity}</p>
                                <p><strong>Amount Paid:</strong> ₹${Number(price).toLocaleString()}</p>
                                <p><strong>Booking Date:</strong> ${booking_date}</p>
                                ${payment_id ? `<p><strong>Payment ID:</strong> ${payment_id}</p>` : ''}
                            </div>
                            <div style="background: #e7f3ff; padding: 15px; border-radius: 8px; margin: 20px 0;">
                                <h4 style="color: #1976d2; margin-top: 0;">📞 Next Steps:</h4>
                                <ul>
                                    <li>Our team will contact you within 24 hours</li>
                                    <li>Please keep all required documents ready</li>
                                    <li>Check your email regularly for updates</li>
                                    <li>Save this email for your records</li>
                                </ul>
                            </div>
                            <p>Best regards,<br>Visa Services Team</p>
                        </div>
                    `;

                    // Don't wait for email to complete booking response
                    sendMail(email, "Booking Confirmation - Service Successfully Booked", bookingMsg)
                        .then(result => {
                            if (result.success) {
                                console.log(`Booking confirmation sent to ${email}`);
                            } else {
                                console.error(`Failed to send booking confirmation to ${email}:`, result.error);
                            }
                        });
                }

                res.json({ 
                    success: true, 
                    message: "Booking saved successfully",
                    bookingId: bookingId 
                });
            });
        }
    });
});

// Serve React frontend for any unknown route (except API and static)
app.use((req, res, next) => {
  if (
    req.method === 'GET' &&
    !req.path.startsWith('/api') &&
    !req.path.startsWith('/uploads') &&
    !req.path.startsWith('/static')
  ) {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
  } else {
    next();
  }
});

// Place this just before app.listen(...)
app.use((req, res, next) => {
    res.status(404).json({ success: false, message: `Not found: ${req.method} ${req.originalUrl}` });
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Test the connection: http://localhost:${PORT}/api/test`);
});