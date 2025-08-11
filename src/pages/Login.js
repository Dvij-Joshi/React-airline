import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Swal from 'sweetalert2';
import { loginUser } from '../utils/auth';
import { ButtonLoader, FormLoader } from '../components/LoadingSpinner';
import './Login.css';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    // Basic validation
    if (!formData.email || !formData.password) {
      Swal.fire({
        title: 'Error!',
        text: 'Please fill in all fields',
        icon: 'error',
        confirmButtonText: 'OK'
      });
      setIsLoading(false);
      return;
    }

    try {
      const endpoint = 'http://localhost:3000/api/login';
      // Always use regular login endpoint - admin login will be handled automatically
        const response = await axios.post('http://localhost:3000/api/login', {
          email: formData.email,
          password: formData.password
        });

      if (response.data.success) {
        // Store user data and notify components
        const userData = {
          id: response.data.user.id,
          name: response.data.user.name,
          fname: response.data.user.fname,
          email: response.data.user.email,
          mobile: response.data.user.number,
          role: response.data.user.role
        };
        
        loginUser(userData);
        
        Swal.fire({
          title: 'Success!',
          text: `Welcome back, ${response.data.user.name}!`,
          icon: 'success',
          confirmButtonText: 'Continue'
        }).then(() => {
          navigate('/');
        });
      }
    } catch (error) {
      console.error('Login error:', error);
      
      const errorMessage = error.response?.data?.message || 'Login failed. Please try again.';
      
      Swal.fire({
        title: 'Login Failed',
        text: errorMessage,
        icon: 'error',
        confirmButtonText: 'OK'
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="row align-items-center min-vh-100">
          <div className="col-lg-6 login-image-section">
            <div className="login-image">
              <img src="/images/hero-bg.jpg" alt="Login Background" />
              <div className="login-overlay">
                <div className="login-content">
                  <h2>Welcome Back!</h2>
                  <p>Sign in to access your visa application dashboard and track your progress.</p>
                  <div className="features-list">
                    <div className="feature-item">
                      <i className="fa fa-check-circle"></i>
                      <span>Track your applications</span>
                    </div>
                    <div className="feature-item">
                      <i className="fa fa-check-circle"></i>
                      <span>Manage documents</span>
                    </div>
                    <div className="feature-item">
                      <i className="fa fa-check-circle"></i>
                      <span>Get expert support</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div className="col-lg-6 login-form-section">
            <div className="login-form-container">
              <div className="login-header">
                <h1>Sign In</h1>
                <p>Enter your credentials to access your account</p>
              </div>
              
              <form onSubmit={handleSubmit} className="login-form" style={{ position: 'relative' }}>
                {isLoading && <FormLoader text="Authenticating..." />}
                <div className="form-group">
                  <label htmlFor="email">Email Address</label>
                  <div className="input-group">
                    <i className="fa fa-envelope input-icon"></i>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      className="form-control"
                      placeholder="Enter your email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="password">Password</label>
                  <div className="input-group">
                    <i className="fa fa-lock input-icon"></i>
                    <input
                      type="password"
                      id="password"
                      name="password"
                      className="form-control"
                      placeholder="Enter your password"
                      value={formData.password}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-options">
                  <div className="empty-div"></div>
                  <Link to="/forgot-password" className="forgot-password">
                    Forgot Password?
                  </Link>
                </div>

                <button 
                  type="submit" 
                  className={`login-btn ${isLoading ? 'loading' : ''}`}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <ButtonLoader text="Signing In..." />
                  ) : (
                    'Sign In'
                  )}
                </button>

                <div className="signup-link">
                  <p>Don't have an account? <Link to="/register">Sign up here</Link></p>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;