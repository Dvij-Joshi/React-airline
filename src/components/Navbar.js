import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { getCurrentUser, logoutUser } from '../utils/auth';
import './Navbar.css';

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
      setIsScrolled(scrollTop > 50);
    };

    // Check for logged in user
    const checkUser = () => {
      const userData = getCurrentUser();
      setUser(userData);
    };

    // Custom event listener for login/logout events
    const handleAuthChange = () => {
      checkUser();
    };

    window.addEventListener('scroll', handleScroll);
    window.addEventListener('storage', checkUser);
    window.addEventListener('userLoggedIn', handleAuthChange);
    window.addEventListener('userLoggedOut', handleAuthChange);
    
    // Initial check
    checkUser();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('storage', checkUser);
      window.removeEventListener('userLoggedIn', handleAuthChange);
      window.removeEventListener('userLoggedOut', handleAuthChange);
    };
  }, []);

  const handleLogout = () => {
    Swal.fire({
      title: 'Logout',
      text: 'Are you sure you want to logout?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Yes, Logout',
      cancelButtonText: 'Cancel'
    }).then((result) => {
      if (result.isConfirmed) {
        logoutUser();
        setUser(null);
        
        Swal.fire({
          title: 'Logged Out',
          text: 'You have been successfully logged out.',
          icon: 'success',
          timer: 1500,
          showConfirmButton: false
        }).then(() => {
          navigate('/');
        });
      }
    });
  };

  return (
    <>
      {/* Hero Background */}
      <div className="hero_bg_box">
        <div className="img-box">
          <img src="/images/hero-bg.jpg" alt="Hero Background" />
        </div>
      </div>

      {/* Header Section */}
      <header className={`header_section ${isScrolled ? 'scrolled' : ''}`}>
        <div className="header_top">
          <div className="container-fluid">
            <div className="contact_link-container">
              <a href="#" className="contact_link1">
                <i className="fa fa-map-marker" aria-hidden="true"></i>
                <span>Gujarat, India</span>
              </a>
              <a href="tel:+911234567890" className="contact_link2">
                <i className="fa fa-phone" aria-hidden="true"></i>
                <span>Call : +91 1234567890</span>
              </a>
              <a href="mailto:info@viseas.com" className="contact_link3">
                <i className="fa fa-envelope" aria-hidden="true"></i>
                <span>info@viseas.com</span>
              </a>
            </div>
          </div>
        </div>
        <div className="header_bottom">
          <div className="container-fluid">
            <nav className="navbar navbar-expand-lg custom_nav-container">
              <Link className="navbar-brand" to="/">
                <span>Viseas</span>
              </Link>
              <button 
                className="navbar-toggler" 
                type="button" 
                data-toggle="collapse" 
                data-target="#navbarSupportedContent"
              >
                <span></span>
                <span></span>
                <span></span>
              </button>
              <div className="collapse navbar-collapse ml-auto" id="navbarSupportedContent">
                <ul className="navbar-nav">
                  <li className={`nav-item ${location.pathname === '/' ? 'active' : ''}`}>
                    <Link className="nav-link" to="/">Home</Link>
                  </li>
                  <li className={`nav-item ${location.pathname === '/services' ? 'active' : ''}`}>
                    <Link className="nav-link" to="/services">Services</Link>
                  </li>
                  <li className={`nav-item ${location.pathname === '/about' ? 'active' : ''}`}>
                    <Link className="nav-link" to="/about">About</Link>
                  </li>
                  <li className={`nav-item ${location.pathname === '/destinations' ? 'active' : ''}`}>
                    <Link className="nav-link" to="/destinations">Countries</Link>
                  </li>
                  <li className={`nav-item ${location.pathname === '/contact' ? 'active' : ''}`}>
                    <Link className="nav-link" to="/contact">Contact us</Link>
                  </li>
                  
                  {/* Show login/register if user is not logged in */}
                  {!user ? (
                    <>
                      <li className={`nav-item ${location.pathname === '/login' ? 'active' : ''}`}>
                        <Link className="nav-link login-btn" to="/login">Login</Link>
                      </li>
                      <li className={`nav-item ${location.pathname === '/register' ? 'active' : ''}`}>
                        <Link className="nav-link register-btn" to="/register">Register</Link>
                      </li>
                    </>
                  ) : (
                    /* Show user info and logout if user is logged in */
                    <>
                      {user && user.role === 'admin' && (
                        <li className="nav-item">
                          <Link className="nav-link" to="/add-service">Add Service</Link>
                        </li>
                      )}
                      <li className="nav-item user-info">
                        <span className="nav-link user-name">
                          <i className="fa fa-user"></i> Welcome, {user.fname} {user.name}
                        </span>
                      </li>
                      <li className="nav-item">
                        <button className="nav-link logout-btn" onClick={handleLogout}>
                          <i className="fa fa-sign-out"></i> Logout
                        </button>
                      </li>
                    </>
                  )}
                </ul>
              </div>
            </nav>
          </div>
        </div>
      </header>
    </>
  );
};

export default Navbar;