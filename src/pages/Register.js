import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Register.css';
import axios from 'axios';
import { ButtonLoader, FormLoader } from '../components/LoadingSpinner';

const Register = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    agreeTerms: false
  });

  const [isLoading, setIsLoading] = useState(false);
  const [passwordMatch, setPasswordMatch] = useState(true);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));

    // Check password match
    if (name === 'confirmPassword' || name === 'password') {
      const password = name === 'password' ? value : formData.password;
      const confirmPassword = name === 'confirmPassword' ? value : formData.confirmPassword;
      setPasswordMatch(password === confirmPassword || confirmPassword === '');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      alert('Passwords do not match!');
      return;
    }

    if (!formData.agreeTerms) {
      alert('Please agree to the terms and conditions!');
      return;
    }

    setIsLoading(true);
    
    try {
      // Send registration data to backend
      const response = await axios.post('http://localhost:3000/api/register', {
        name: formData.lastName, // last name
        fname: formData.firstName, // first name
        email: formData.email,
        number: formData.phone, // phone number
        password: formData.password
      });

      if (response.data.success) {
        alert('Registration successful! Please login to continue.');
        navigate('/login');
      } else {
        alert(response.data.message || 'Registration failed.');
      }
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Registration failed. Please try again.';
      alert(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="register-page">
      <div className="register-container">
        <div className="row align-items-center min-vh-100">
          <div className="col-lg-6 register-image-section">
            <div className="register-image">
              <img src="/images/hero-bg.jpg" alt="Register Background" />
              <div className="register-overlay">
                <div className="register-content">
                  <h2>Join Viseas Today!</h2>
                  <p>Create your account and start your visa application journey with our expert guidance.</p>
                  <div className="benefits-list">
                    <div className="benefit-item">
                      <i className="fa fa-star"></i>
                      <span>Expert visa consultation</span>
                    </div>
                    <div className="benefit-item">
                      <i className="fa fa-star"></i>
                      <span>Fast application processing</span>
                    </div>
                    <div className="benefit-item">
                      <i className="fa fa-star"></i>
                      <span>24/7 customer support</span>
                    </div>
                    <div className="benefit-item">
                      <i className="fa fa-star"></i>
                      <span>High success rate</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div className="col-lg-6 register-form-section">
            <div className="register-form-container">
              <div className="register-header">
                <h1>Create Account</h1>
                <p>Fill in your details to get started</p>
              </div>
              
              <form onSubmit={handleSubmit} className="register-form" style={{ position: 'relative' }}>
                {isLoading && <FormLoader text="Creating your account..." />}
                <div className="row">
                  <div className="col-md-6">
                    <div className="form-group">
                      <label htmlFor="firstName">First Name</label>
                      <div className="input-group">
                        <i className="fa fa-user input-icon"></i>
                        <input
                          type="text"
                          id="firstName"
                          name="firstName"
                          className="form-control"
                          placeholder="First name"
                          value={formData.firstName}
                          onChange={handleChange}
                          required
                        />
                      </div>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="form-group">
                      <label htmlFor="lastName">Last Name</label>
                      <div className="input-group">
                        <i className="fa fa-user input-icon"></i>
                        <input
                          type="text"
                          id="lastName"
                          name="lastName"
                          className="form-control"
                          placeholder="Last name"
                          value={formData.lastName}
                          onChange={handleChange}
                          required
                        />
                      </div>
                    </div>
                  </div>
                </div>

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
                  <label htmlFor="phone">Phone Number</label>
                  <div className="input-group">
                    <i className="fa fa-phone input-icon"></i>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      className="form-control"
                      placeholder="Enter your phone number"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="row">
                  <div className="col-md-6">
                    <div className="form-group">
                      <label htmlFor="password">Password</label>
                      <div className="input-group">
                        <i className="fa fa-lock input-icon"></i>
                        <input
                          type="password"
                          id="password"
                          name="password"
                          className="form-control"
                          placeholder="Create password"
                          value={formData.password}
                          onChange={handleChange}
                          required
                        />
                      </div>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="form-group">
                      <label htmlFor="confirmPassword">Confirm Password</label>
                      <div className="input-group">
                        <i className="fa fa-lock input-icon"></i>
                        <input
                          type="password"
                          id="confirmPassword"
                          name="confirmPassword"
                          className={`form-control ${!passwordMatch ? 'error' : ''}`}
                          placeholder="Confirm password"
                          value={formData.confirmPassword}
                          onChange={handleChange}
                          required
                        />
                      </div>
                      {!passwordMatch && (
                        <small className="error-text">Passwords do not match</small>
                      )}
                    </div>
                  </div>
                </div>

                <div className="form-options">
                  <div className="terms-agreement">
                    <input
                      type="checkbox"
                      id="agreeTerms"
                      name="agreeTerms"
                      checked={formData.agreeTerms}
                      onChange={handleChange}
                      required
                    />
                    <label htmlFor="agreeTerms">
                      I agree to the <Link to="/terms">Terms & Conditions</Link> and <Link to="/privacy">Privacy Policy</Link>
                    </label>
                  </div>
                </div>

                <button 
                  type="submit" 
                  className={`register-btn ${isLoading ? 'loading' : ''}`}
                  disabled={isLoading || !passwordMatch}
                >
                  {isLoading ? (
                    <ButtonLoader text="Creating Account..." />
                  ) : (
                    'Create Account'
                  )}
                </button>

                {/* <div className="social-register">
                  <p>Or sign up with</p>
                  <div className="social-buttons">
                    <button type="button" className="social-btn google-btn">
                      <i className="fa fa-google"></i>
                      Google
                    </button>
                    <button type="button" className="social-btn facebook-btn">
                      <i className="fa fa-facebook"></i>
                      Facebook
                    </button>
                  </div>
                </div> */}

                <div className="login-link">
                  <p>Already have an account? <Link to="/login">Sign in here</Link></p>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;