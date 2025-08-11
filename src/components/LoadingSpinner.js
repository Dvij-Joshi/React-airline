import React, { useEffect } from 'react';
import './LoadingSpinner.css';

// Main Loading Spinner Component
export const LoadingSpinner = ({ size = 'medium', color = 'primary', text = 'Loading...' }) => {
  return (
    <div className={`loading-spinner-container ${size} fade-in`}>
      <div className={`loading-spinner ${color}`}>
        <div className="spinner-ring"></div>
        <div className="spinner-ring"></div>
        <div className="spinner-ring"></div>
        <div className="spinner-ring"></div>
      </div>
      {text && <p className="loading-text blur-in">{text}</p>}
    </div>
  );
};

// Page Loading Overlay
export const PageLoader = ({ text = 'Loading...', exit = false }) => {
  return (
    <div className={`page-loader-overlay content-transition visible ${exit ? 'exit' : ''}`}>
      <div className={`page-loader-content slide-up ${exit ? 'exit' : ''}`}>
        <div className="visa-logo-loader">
          <div className="logo-animation">
            <span>V</span>
            <span>i</span>
            <span>s</span>
            <span>e</span>
            <span>a</span>
            <span>s</span>
          </div>
        </div>
        <div className="loading-dots">
          <div className="dot"></div>
          <div className="dot"></div>
          <div className="dot"></div>
        </div>
        <p className="loader-text">{text}</p>
      </div>
    </div>
  );
};

// Button Loading State
export const ButtonLoader = ({ text = 'Loading...', variant = 'primary' }) => {
  return (
    <div className={`button-loader ${variant} fade-in`}>
      <div className="button-spinner">
        <div className="spinner-circle"></div>
      </div>
      <span className="blur-in">{text}</span>
    </div>
  );
};

// Card Skeleton Loader
export const CardSkeleton = ({ count = 1 }) => {
  return (
    <div className="skeleton-container fade-in">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="skeleton-card" style={{ animationDelay: `${index * 0.1}s` }}>
          <div className="skeleton-image"></div>
          <div className="skeleton-content">
            <div className="skeleton-title"></div>
            <div className="skeleton-text"></div>
            <div className="skeleton-text short"></div>
            <div className="skeleton-button"></div>
          </div>
        </div>
      ))}
    </div>
  );
};

// Form Loading Overlay
export const FormLoader = ({ text = 'Processing...' }) => {
  useEffect(() => {
    // Add class to body to prevent scrolling during form processing
    document.body.style.overflow = 'hidden';
    
    // Clean up function
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  return (
    <div className="form-loader-overlay content-transition visible">
      <div className="form-loader-content blur-in">
        <div className="pulse-loader">
          <div className="pulse-ring"></div>
        </div>
        <p className="form-loader-text">{text}</p>
      </div>
    </div>
  );
};

export default LoadingSpinner;