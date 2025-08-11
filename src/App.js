import React, { useEffect, useState, useCallback } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Destinations from './pages/Destinations';
import Services from './pages/Services';
import About from './pages/About';
import Contact from './pages/Contact';
import BookingForm from './pages/BookingForm';
import AddService from './pages/AddService';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';

import { PageLoader } from './components/LoadingSpinner';
import { setupAnimations } from './utils/animations';
import './App.css';

// Wrapper component to add loading animation to pages
const PageWithLoader = ({ component: Component, ...rest }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [showLoader, setShowLoader] = useState(true);
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    setIsLoading(true);
    setShowLoader(true);
    setShowContent(false);
    
    // Prevent scrolling during loading
    document.body.style.overflow = 'hidden';
    
    // Simulate loading time
    const loadingTimer = setTimeout(() => {
      // Hide loader with transition
      setShowLoader(false);
      
      // Show content after loader transition completes
      setTimeout(() => {
        setShowContent(true);
        setIsLoading(false);
        // Re-enable scrolling
        document.body.style.overflow = '';
      }, 300);
    }, 1200);

    return () => {
      clearTimeout(loadingTimer);
      document.body.style.overflow = '';
    };
  }, [rest.key]); // Only re-run when key (location) changes

  return (
    <>
      {showLoader && <PageLoader text="Loading..." />}
      <div className={`content-transition ${showContent ? 'visible' : 'hidden'}`}>
        {showContent && <Component {...rest} />}
      </div>
    </>
  );
};

function App() {
  const [location, setLocation] = useState(window.location.pathname);

  useEffect(() => {
    setupAnimations();
  }, []);

  // Track location changes
  useEffect(() => {
    const handleLocationChange = () => {
      if (location !== window.location.pathname) {
        setLocation(window.location.pathname);
      }
    };

    window.addEventListener('popstate', handleLocationChange);
    return () => window.removeEventListener('popstate', handleLocationChange);
  }, [location]);

  return (
    <Router>
      <div className="App">
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<PageWithLoader key={location} component={Home} />} />
            <Route path="/destinations" element={<PageWithLoader key={location} component={Destinations} />} />
            <Route path="/services" element={<PageWithLoader key={location} component={Services} />} />
            <Route path="/about" element={<PageWithLoader key={location} component={About} />} />
            <Route path="/contact" element={<PageWithLoader key={location} component={Contact} />} />
            <Route path="/book" element={<PageWithLoader key={location} component={BookingForm} />} />
            <Route path="/add-service" element={<PageWithLoader key={location} component={AddService} />} />
            <Route path="/login" element={<PageWithLoader key={location} component={Login} />} />
            <Route path="/register" element={<PageWithLoader key={location} component={Register} />} />
            <Route path="/forgot-password" element={<PageWithLoader key={location} component={ForgotPassword} />} />

          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

export default App;
