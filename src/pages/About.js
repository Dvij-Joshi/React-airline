import React from 'react';
import { Link } from 'react-router-dom';
import './About.css';

const About = () => {
  return (
    <div className="about-page">
      <section className="about_section layout_padding">
        <div className="container">
          <div className="row">
            <div className="col-lg-6 px-0">
              <div className="img_container">
                <div className="img-box">
                  <img src="/images/about-img.jpg" alt="About Us" />
                </div>
              </div>
            </div>
            <div className="col-lg-6 px-0">
              <div className="detail-box">
                <div className="heading_container">
                  <h2>Who Are We?</h2>
                </div>
                <p>
                  We are a leading visa service provider committed to delivering exceptional travel experiences. 
                  Our mission is to connect people and places with professional visa services, expert guidance, 
                  and seamless processing. With years of experience in the immigration industry, we pride ourselves 
                  on our customer service and commitment to excellence.
                </p>
                <p>
                  Our team of experienced professionals understands the complexities of visa applications and 
                  immigration procedures. We work tirelessly to ensure that your visa application process is 
                  smooth, efficient, and successful.
                </p>
                <div className="stats-mini">
                  <div className="stat-mini">
                    <span className="number">5000+</span>
                    <span className="label">Visas Processed</span>
                  </div>
                  <div className="stat-mini">
                    <span className="number">98%</span>
                    <span className="label">Success Rate</span>
                  </div>
                  <div className="stat-mini">
                    <span className="number">10+</span>
                    <span className="label">Years Experience</span>
                  </div>
                </div>
                <div className="btn-box">
                  <Link to="/contact" className="read-more-btn">Contact Us</Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;