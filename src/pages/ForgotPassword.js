import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Swal from 'sweetalert2';
import { ButtonLoader, FormLoader } from '../components/LoadingSpinner';
import './Login.css';

const ForgotPassword = () => {
  const [step, setStep] = useState('email'); // 'email', 'otp', 'reset'
  const [formData, setFormData] = useState({
    email: '',
    otp: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSendOTP = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    if (!formData.email) {
      Swal.fire({
        title: 'Error!',
        text: 'Please enter your email address',
        icon: 'error',
        confirmButtonText: 'OK'
      });
      setIsLoading(false);
      return;
    }

    try {
      const response = await axios.post('http://localhost:3000/api/forgot-password', {
        email: formData.email
      });

      if (response.data.success) {
        Swal.fire({
          title: 'Success!',
          text: 'OTP has been sent to your email',
          icon: 'success',
          confirmButtonText: 'OK'
        });
        setStep('otp');
      }
    } catch (error) {
      console.error('Send OTP error:', error);
      
      const errorMessage = error.response?.data?.message || 'Failed to send OTP. Please try again.';
      
      Swal.fire({
        title: 'Error',
        text: errorMessage,
        icon: 'error',
        confirmButtonText: 'OK'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    if (!formData.otp) {
      Swal.fire({
        title: 'Error!',
        text: 'Please enter the OTP',
        icon: 'error',
        confirmButtonText: 'OK'
      });
      setIsLoading(false);
      return;
    }

    try {
      const response = await axios.post('http://localhost:3000/api/verify-otp', {
        email: formData.email,
        otp: formData.otp
      });

      if (response.data.success) {
        setStep('reset');
      }
    } catch (error) {
      console.error('Verify OTP error:', error);
      
      const errorMessage = error.response?.data?.message || 'Invalid OTP. Please try again.';
      
      Swal.fire({
        title: 'Error',
        text: errorMessage,
        icon: 'error',
        confirmButtonText: 'OK'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    if (!formData.newPassword || !formData.confirmPassword) {
      Swal.fire({
        title: 'Error!',
        text: 'Please fill in all fields',
        icon: 'error',
        confirmButtonText: 'OK'
      });
      setIsLoading(false);
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      Swal.fire({
        title: 'Error!',
        text: 'Passwords do not match',
        icon: 'error',
        confirmButtonText: 'OK'
      });
      setIsLoading(false);
      return;
    }

    if (formData.newPassword.length < 6) {
      Swal.fire({
        title: 'Error!',
        text: 'Password must be at least 6 characters long',
        icon: 'error',
        confirmButtonText: 'OK'
      });
      setIsLoading(false);
      return;
    }

    try {
      const response = await axios.post('http://localhost:3000/api/reset-password', {
        email: formData.email,
        otp: formData.otp,
        newPassword: formData.newPassword
      });

      if (response.data.success) {
        Swal.fire({
          title: 'Success!',
          text: 'Your password has been reset successfully',
          icon: 'success',
          confirmButtonText: 'OK'
        }).then(() => {
          navigate('/login');
        });
      }
    } catch (error) {
      console.error('Reset password error:', error);
      
      const errorMessage = error.response?.data?.message || 'Failed to reset password. Please try again.';
      
      Swal.fire({
        title: 'Error',
        text: errorMessage,
        icon: 'error',
        confirmButtonText: 'OK'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 'email':
        return (
          <form onSubmit={handleSendOTP} className="login-form" style={{ position: 'relative' }}>
            {isLoading && <FormLoader text="Sending OTP..." />}
            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <div className="input-group">
                <i className="fa fa-envelope input-icon"></i>
                <input
                  type="email"
                  id="email"
                  name="email"
                  className="form-control"
                  placeholder="Enter your email address"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <button 
              type="submit" 
              className={`login-btn ${isLoading ? 'loading' : ''}`}
              disabled={isLoading}
            >
              {isLoading ? (
                <ButtonLoader text="Sending OTP..." />
              ) : (
                'Send OTP'
              )}
            </button>

            <div className="signup-link">
              <p>Remember your password? <Link to="/login">Back to login</Link></p>
            </div>
          </form>
        );

      case 'otp':
        return (
          <form onSubmit={handleVerifyOTP} className="login-form" style={{ position: 'relative' }}>
            {isLoading && <FormLoader text="Verifying OTP..." />}
            <div className="form-group">
              <label htmlFor="otp">Enter OTP</label>
              <div className="input-group">
                <i className="fa fa-key input-icon"></i>
                <input
                  type="text"
                  id="otp"
                  name="otp"
                  className="form-control"
                  placeholder="Enter 6 digit OTP"
                  value={formData.otp}
                  onChange={handleChange}
                  maxLength="6"
                  required
                />
              </div>
              <small className="form-text text-muted">
                Check your email for the OTP. Valid for 10 minutes.
              </small>
            </div>

            <button 
              type="submit" 
              className={`login-btn ${isLoading ? 'loading' : ''}`}
              disabled={isLoading}
            >
              {isLoading ? (
                <ButtonLoader text="Verifying..." />
              ) : (
                'Verify OTP'
              )}
            </button>

            <div className="signup-link">
              <p>Didn't receive OTP? <button type="button" onClick={() => setStep('email')} className="btn-link">Resend</button></p>
            </div>
          </form>
        );

      case 'reset':
        return (
          <form onSubmit={handleResetPassword} className="login-form" style={{ position: 'relative' }}>
            {isLoading && <FormLoader text="Resetting password..." />}
            <div className="form-group">
              <label htmlFor="newPassword">New Password</label>
              <div className="input-group">
                <i className="fa fa-lock input-icon"></i>
                <input
                  type="password"
                  id="newPassword"
                  name="newPassword"
                  className="form-control"
                  placeholder="Enter new password"
                  value={formData.newPassword}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <div className="input-group">
                <i className="fa fa-lock input-icon"></i>
                <input
                  type="password"
                  id="confirmPassword"
                  name="confirmPassword"
                  className="form-control"
                  placeholder="Confirm new password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <button 
              type="submit" 
              className={`login-btn ${isLoading ? 'loading' : ''}`}
              disabled={isLoading}
            >
              {isLoading ? (
                <ButtonLoader text="Resetting..." />
              ) : (
                'Reset Password'
              )}
            </button>

            <div className="signup-link">
              <p>Remember your password? <Link to="/login">Back to login</Link></p>
            </div>
          </form>
        );

      default:
        return null;
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="row align-items-center min-vh-100">
          <div className="col-lg-6 login-image-section">
            <div className="login-image">
              <img src="/images/hero-bg.jpg" alt="Forgot Password Background" />
              <div className="login-overlay">
                <div className="login-content">
                  <h2>Reset Your Password</h2>
                  <p>Follow the steps to securely reset your password and regain access to your account.</p>
                  <div className="features-list">
                    <div className="feature-item">
                      <i className="fa fa-shield-alt"></i>
                      <span>Secure password reset</span>
                    </div>
                    <div className="feature-item">
                      <i className="fa fa-envelope"></i>
                      <span>Email verification</span>
                    </div>
                    <div className="feature-item">
                      <i className="fa fa-check-circle"></i>
                      <span>Instant access recovery</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div className="col-lg-6 login-form-section">
            <div className="login-form-container">
              <div className="login-header">
                <h1>
                  {step === 'email' && 'Forgot Password'}
                  {step === 'otp' && 'Verify OTP'}
                  {step === 'reset' && 'Reset Password'}
                </h1>
                <p>
                  {step === 'email' && 'Enter your email to receive password reset instructions'}
                  {step === 'otp' && 'Enter the OTP sent to your email'}
                  {step === 'reset' && 'Create a new password for your account'}
                </p>
              </div>
              
              {renderStep()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;