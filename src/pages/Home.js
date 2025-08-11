import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import './Home.css';

const Home = () => {
  useEffect(() => {
    // Add loaded class to body for fade-in effect
    document.body.classList.add('loaded');
    
    // Counter animation
    const animateCounter = (element, target) => {
      let current = 0;
      const increment = target / 50;
      const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
          element.textContent = element.getAttribute('data-original');
          clearInterval(timer);
        } else {
          const suffix = element.getAttribute('data-original').includes('+') ? '+' : 
                        element.getAttribute('data-original').includes('%') ? '%' : '';
          element.textContent = Math.floor(current) + suffix;
        }
      }, 40);
    };

    // Intersection Observer for stats animation
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const statNumber = entry.target.querySelector('.stat-number');
          if (statNumber && !statNumber.classList.contains('animated')) {
            statNumber.classList.add('animated');
            const target = parseInt(statNumber.getAttribute('data-target'));
            setTimeout(() => animateCounter(statNumber, target), 500);
          }
        }
      });
    });

    document.querySelectorAll('.stat-item').forEach(stat => {
      observer.observe(stat);
    });

    // Parallax effect for floating elements
    const handleScroll = () => {
      const scrolled = window.pageYOffset;
      const parallaxElements = document.querySelectorAll('.floating-circle');
      const speed = 0.5;

      parallaxElements.forEach(element => {
        const yPos = -(scrolled * speed);
        element.style.transform = `translateY(${yPos}px)`;
      });
    };

    window.addEventListener('scroll', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const scrollToNext = () => {
    const heroSection = document.querySelector('.hero_area');
    const nextSection = heroSection.nextElementSibling;
    if (nextSection) {
      nextSection.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    } else {
      window.scrollTo({
        top: window.innerHeight,
        behavior: 'smooth'
      });
    }
  };

  return (
    <div className="home-page">
      <main>
        {/* Hero Section */}
        <section className="hero_area">
          <div className="container">
            <div className="row">
              <div className="col-md-8">
                <div className="hero-content">
                  <div className="hero-badge">
                    <i className="fas fa-star"></i>
                    Trusted by 500+ Companies Worldwide
                  </div>
                  <h1 className="hero-title">
                    Transform Your Vision Into Reality
                  </h1>
                  <p className="hero-subtitle">
                    We provide innovative solutions that drive growth and success for your business. Experience excellence
                    with our comprehensive services tailored to meet your unique needs.
                  </p>
                  <div className="hero-cta">
                    <Link to="/services" className="btn btn-primary-hero">
                      Explore Services
                    </Link>
                    <Link to="/contact" className="btn btn-secondary-hero">
                      Get Started
                    </Link>
                  </div>
                  <div className="hero-stats">
                    <div className="stat-item">
                      <span className="stat-number" data-target="500" data-original="500+">500+</span>
                      <span className="stat-label">Projects</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-number" data-target="50" data-original="50+">50+</span>
                      <span className="stat-label">Countries</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-number" data-target="99" data-original="99%">99%</span>
                      <span className="stat-label">Success Rate</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Floating Animation Elements */}
          <div className="floating-elements">
            <div className="floating-circle circle-1"></div>
            <div className="floating-circle circle-2"></div>
            <div className="floating-circle circle-3"></div>
          </div>

          {/* Particle Effects */}
          <div className="particles">
            <div className="particle"></div>
            <div className="particle"></div>
            <div className="particle"></div>
            <div className="particle"></div>
            <div className="particle"></div>
            <div className="particle"></div>
            <div className="particle"></div>
            <div className="particle"></div>
          </div>

          {/* Scroll Indicator */}
          <div className="scroll-indicator" onClick={scrollToNext}>
            <span>Scroll</span>
            <div className="scroll-arrow"></div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Home;