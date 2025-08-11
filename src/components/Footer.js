import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

const Footer = () => {
  const [email, setEmail] = useState('');
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    if (email) {
      alert('Thank you for subscribing to our newsletter!');
      setEmail('');
    }
  };

  return (
    <>
      {/* Info Section */}
      <section className="info_section">
        <div className="container">
          <div className="row">
            <div className="col-md-3 info_logo">
              <Link className="navbar-brand" to="/">
                <span>Viseas</span>
              </Link>
              <p>Professional visa and immigration services worldwide. We help you transform your vision into reality with our comprehensive solutions.</p>
            </div>
            <div className="col-md-3 info_links">
              <h5>Useful Links</h5>
              <ul>
                <li><Link to="/services">Our Services</Link></li>
                <li><Link to="/about">About Us</Link></li>
                <li><Link to="/destinations">Countries</Link></li>
                <li><Link to="/contact">Contact Us</Link></li>
              </ul>
            </div>
            <div className="col-md-3 info_info">
              <h5>Contact Us</h5>
              <div className="info_contact">
                <a href="#"><i className="fa fa-map-marker"></i><span>Vadodara, Gujarat, India</span></a>
                <a href="tel:+011234567890"><i className="fa fa-phone"></i><span>Call : +91 1234567890</span></a>
                <a href="mailto:info@viseas.com"><i className="fa fa-envelope"></i><span>info@viseas.com</span></a>
              </div>
            </div>
            <div className="col-md-3 info_form">
              <h5>Newsletter</h5>
              <form onSubmit={handleNewsletterSubmit}>
                <input 
                  type="email" 
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <button type="submit">Subscribe</button>
              </form>
              <div className="social_box">
                <a href="#"><i className="fa fa-facebook"></i></a>
                <a href="#"><i className="fa fa-twitter"></i></a>
                <a href="#"><i className="fa fa-youtube"></i></a>
                <a href="#"><i className="fa fa-instagram"></i></a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="container-fluid footer_section">
        <p>&copy; <span id="displayYear">{currentYear}</span> All Rights Reserved By <a href="#">Viseas</a></p>
      </footer>
    </>
  );
};

export default Footer;