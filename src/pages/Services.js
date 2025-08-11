import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Services.css';
import axios from 'axios';
import { CardSkeleton, ButtonLoader } from '../components/LoadingSpinner';

const Services = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(null);
  const navigate = useNavigate();

  const handleBookService = (service) => {
    // Check if user is logged in using the correct key
    const user = JSON.parse(localStorage.getItem('viseasUser') || '{}');
    
    console.log('User data:', user); // Debug log
    
    if (!user.email || !user.id) {
      alert('Please login to book a service');
      navigate('/login');
      return;
    }

    // Set loading state for this specific service
    setBookingLoading(service.id);
    
    // Proceed directly to payment gateway
    processPayment(service, user);
  };

  const processPayment = (service, user) => {
    // Razorpay payment integration following professor's approach
    const options = {
      "key": process.env.REACT_APP_RAZORPAY_KEY, // Your Razorpay key
      "amount": Number(service.service_price) * 100, // Convert to paise
      "name": "Visa Services",
      "description": `Booking for ${service.service_name}`,
      "currency": "INR",
      "netbanking": true,
      prefill: {
        name: user.name || "Customer",
        email: user.email,
        contact: user.mobile || user.phone || "9999999999",
      },
      notes: {
        service_id: service.id,
        user_id: user.id,
      },
      "handler": function (response) {
        console.log("Razorpay payment successful:", response);
        
        // Save booking only after successful payment
        const bookingData = {
          service_id: service.id,
          price: Number(service.service_price),
          user_id: user.id,
          email: user.email,
          payment_id: response.razorpay_payment_id
        };

        // Send booking data to backend
        axios.post('http://localhost:3000/api/save_booking', bookingData)
          .then((response) => {
            console.log("Booking saved:", response.data);
            
            if (response.data.success) {
              alert(
                `✅ PAYMENT SUCCESSFUL!\n\n` +
                `Service: ${service.service_name}\n` +
                `Amount Paid: ₹${Number(service.service_price).toLocaleString()}\n` +
                `Payment ID: ${bookingData.payment_id}\n` +
                `Booking ID: ${response.data.bookingId}\n\n` +
                `📧 Confirmation email sent to: ${user.email}\n\n` +
                `Thank you for your booking!`
              );
            } else {
              alert("❌ Booking failed: " + response.data.message);
            }
          })
          .catch((error) => {
            console.error("Error saving booking:", error);
            alert("❌ Error saving booking: " + error.message);
          });
      },
      "theme": {
        "color": "#3b82f6"
      }
    };

    // Open Razorpay payment gateway
    const rzp1 = new window.Razorpay(options);
    rzp1.open();
  };

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const res = await axios.get('http://localhost:3000/api/services');
        console.log('Services API response:', res.data);
        if (res.data && res.data.success && Array.isArray(res.data.services)) {
          console.log('Services data:', res.data.services);
          res.data.services.forEach(service => {
            console.log(`Service ${service.id}: ${service.service_name}, Image: ${service.service_image}`);
          });
          setServices(res.data.services);
        } else {
          setServices([]);
        }
      } catch (err) {
        console.error('Error fetching services:', err);
        setServices([]);
      } finally {
        setLoading(false);
      }
    };
    fetchServices();
  }, []);

  return (
    <div className="services-page">
      {/* Hero Section */}
      <section className="services-hero">
        <div className="services-hero-bg">
          <img src="/images/hero-bg.jpg" alt="Services Background" />
        </div>
        <div className="hero-overlay">
          <div className="container">
            <div className="hero-content">
              <h1>Our Visa Services</h1>
              <p>Professional visa consultation and processing services for all your travel needs</p>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="services-section layout_padding">
        <div className="container">
          <div className="heading_container heading_center">
            <h2>Choose Your Service</h2>
            <p>Select from our comprehensive range of visa services designed for your success</p>
          </div>
          {loading ? (
            <CardSkeleton count={6} />
          ) : services.length === 0 ? (
            <div className="text-center">
              <div className="no-services-message">
                <i className="fa fa-info-circle" style={{ fontSize: '3rem', color: '#64748b', marginBottom: '20px' }}></i>
                <h3>No services available</h3>
                <p>Please check back later for new visa services.</p>
              </div>
            </div>
          ) : (
            <div className="row">
              {services.map((service, index) => (
                <div className="col-md-4 mb-4" key={service.id}>
                  <div className={`service-card fade-in-up`} style={{ animationDelay: `${index * 0.1}s` }}>
                    <div className="service-image">
                      <img
                        src={service.service_image && typeof service.service_image === 'string' ? `http://localhost:3000${service.service_image}` : '/images/s1.png'}
                        alt={service.service_name || 'Service'}
                        onError={e => { 
                          console.error('Image failed to load:', e.target.src);
                          e.target.onerror = null; 
                          e.target.src = '/images/s1.png'; 
                        }}
                        className="service-img-debug"
                        style={{ maxWidth: '100%', height: 'auto' }}
                      />
                    </div>
                    <div className="service-content">
                      <h3 className="service-title">{service.service_name || 'No Name'}</h3>
                      <p className="service-description">{service.description || 'No Description'}</p>
                      <div className="service-meta">
                        <span className="service-city"><i className="fa fa-map-marker"></i> {service.city || 'N/A'}</span>
                        <span className="service-price">₹{service.service_price ? Number(service.service_price).toLocaleString() : 'N/A'}</span>
                      </div>
                      <div className="service-actions" style={{ marginTop: '16px' }}>
                        <button 
                          onClick={() => handleBookService(service)}
                          className="btn btn-primary"
                          disabled={bookingLoading === service.id}
                        >
                          {bookingLoading === service.id ? (
                            <ButtonLoader text="Processing..." />
                          ) : (
                            'Book Now'
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Services;