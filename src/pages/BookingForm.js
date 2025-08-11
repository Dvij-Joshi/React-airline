import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { ButtonLoader, FormLoader } from '../components/LoadingSpinner';
import './BookingForm.css';

const BookingForm = () => {
  const location = useLocation();
  const selectedService = location.state?.service;
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    country: '',
    visaType: '',
    travelDate: '',
    purpose: '',
    documents: null,
    message: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPayment, setShowPayment] = useState(false);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: files ? files[0] : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (selectedService) {
      // If service is selected, proceed to payment
      setShowPayment(true);
    } else {
      // Regular form submission without payment
      setIsSubmitting(true);
      setTimeout(() => {
        alert('Visa application submitted successfully! We will contact you soon.');
        setFormData({
          firstName: '',
          lastName: '',
          email: '',
          phone: '',
          country: '',
          visaType: '',
          travelDate: '',
          purpose: '',
          documents: null,
          message: ''
        });
        setIsSubmitting(false);
      }, 2000);
    }
  };

  const handlePayment = async () => {
    setIsSubmitting(true);
    
    try {
      // Create payment payload
      const paymentData = {
        amount: selectedService.price * 100, // Convert to paise/cents
        currency: 'INR',
        receipt: `receipt_${Date.now()}`,
        notes: {
          service_id: selectedService.id,
          service_name: selectedService.name,
          customer_name: `${formData.firstName} ${formData.lastName}`,
          customer_email: formData.email,
          customer_phone: formData.phone
        }
      };

      // Call payment API
      const response = await fetch('http://localhost:3000/api/create-payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...paymentData,
          formData: formData
        })
      });

      const result = await response.json();
      
      if (result.success) {
        // Open payment gateway (simulated)
        const options = {
          key: process.env.REACT_APP_RAZORPAY_KEY,
          amount: paymentData.amount,
          currency: paymentData.currency,
          name: 'Visa Services',
          description: selectedService.name,
          order_id: result.orderId,
          handler: function (response) {
            alert(`Payment successful! Payment ID: ${response.razorpay_payment_id}`);
            // Reset form after successful payment
            setFormData({
              firstName: '',
              lastName: '',
              email: '',
              phone: '',
              country: '',
              visaType: '',
              travelDate: '',
              purpose: '',
              documents: null,
              message: ''
            });
            setShowPayment(false);
          },
          prefill: {
            name: `${formData.firstName} ${formData.lastName}`,
            email: formData.email,
            contact: formData.phone
          },
          theme: {
            color: '#3b82f6'
          }
        };

        // For demo purposes, simulate payment success
        setTimeout(() => {
          alert(`Payment of ₹${selectedService.price.toLocaleString()} processed successfully for ${selectedService.name}!`);
          setFormData({
            firstName: '',
            lastName: '',
            email: '',
            phone: '',
            country: '',
            visaType: '',
            travelDate: '',
            purpose: '',
            documents: null,
            message: ''
          });
          setShowPayment(false);
          setIsSubmitting(false);
        }, 2000);
      } else {
        alert('Payment failed. Please try again.');
        setIsSubmitting(false);
      }
    } catch (error) {
      console.error('Payment error:', error);
      alert('Payment failed. Please try again.');
      setIsSubmitting(false);
    }
  };

  const countries = [
    'France', 'Canada', 'United States', 'New Zealand', 'Australia', 'Spain',
    'Germany', 'United Kingdom', 'Italy', 'Japan', 'South Korea', 'Singapore'
  ];

  const visaTypes = [
    'Tourist Visa', 'Business Visa', 'Student Visa', 'Work Visa', 
    'Family Visa', 'Transit Visa', 'Medical Visa'
  ];

  return (
    <div className="booking-page">
      <section className="booking_section layout_padding">
        <div className="container">
          <div className="heading_container heading_center">
            <h2>Visa Application Form</h2>
            <p>Fill out the form below to start your visa application process</p>
          </div>
          
          {selectedService && (
            <div className="row justify-content-center mb-4">
              <div className="col-lg-8">
                <div className="service-summary">
                  <h3>Selected Service</h3>
                  <div className="service-details">
                    <div className="service-info">
                      <img 
                        src={selectedService.image ? `http://localhost:3000${selectedService.image}` : '/images/s1.png'} 
                        alt={selectedService.name}
                        className="service-thumb"
                      />
                      <div className="service-text">
                        <h4>{selectedService.name}</h4>
                        <p>{selectedService.description}</p>
                        <span className="service-location">📍 {selectedService.city}</span>
                      </div>
                    </div>
                    <div className="service-price">
                      <span className="price-label">Service Fee</span>
                      <span className="price-amount">₹{selectedService.price?.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="row justify-content-center">
            <div className="col-lg-8">
              <div className="form_container">
                <form onSubmit={handleSubmit} style={{ position: 'relative' }}>
                  {isSubmitting && !showPayment && <FormLoader text="Submitting application..." />}
                  <div className="row">
                    <div className="col-md-6">
                      <div className="form-group">
                        <label>First Name *</label>
                        <input
                          type="text"
                          className="form-control"
                          name="firstName"
                          value={formData.firstName}
                          onChange={handleChange}
                          required
                        />
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="form-group">
                        <label>Last Name *</label>
                        <input
                          type="text"
                          className="form-control"
                          name="lastName"
                          value={formData.lastName}
                          onChange={handleChange}
                          required
                        />
                      </div>
                    </div>
                  </div>

                  <div className="row">
                    <div className="col-md-6">
                      <div className="form-group">
                        <label>Email Address *</label>
                        <input
                          type="email"
                          className="form-control"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          required
                        />
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="form-group">
                        <label>Phone Number *</label>
                        <input
                          type="tel"
                          className="form-control"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          required
                        />
                      </div>
                    </div>
                  </div>

                  <div className="row">
                    <div className="col-md-6">
                      <div className="form-group">
                        <label>Destination Country *</label>
                        <select
                          className="form-control"
                          name="country"
                          value={formData.country}
                          onChange={handleChange}
                          required
                        >
                          <option value="">Select Country</option>
                          {countries.map((country, index) => (
                            <option key={index} value={country}>{country}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="form-group">
                        <label>Visa Type *</label>
                        <select
                          className="form-control"
                          name="visaType"
                          value={formData.visaType}
                          onChange={handleChange}
                          required
                        >
                          <option value="">Select Visa Type</option>
                          {visaTypes.map((type, index) => (
                            <option key={index} value={type}>{type}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="row">
                    <div className="col-md-6">
                      <div className="form-group">
                        <label>Intended Travel Date *</label>
                        <input
                          type="date"
                          className="form-control"
                          name="travelDate"
                          value={formData.travelDate}
                          onChange={handleChange}
                          required
                        />
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="form-group">
                        <label>Purpose of Travel *</label>
                        <input
                          type="text"
                          className="form-control"
                          name="purpose"
                          value={formData.purpose}
                          onChange={handleChange}
                          placeholder="e.g., Tourism, Business, Education"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Upload Documents</label>
                    <input
                      type="file"
                      className="form-control"
                      name="documents"
                      onChange={handleChange}
                      accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                    />
                    <small className="form-text text-muted">
                      Upload passport copy, photos, or other required documents (PDF, JPG, PNG, DOC)
                    </small>
                  </div>

                  <div className="form-group">
                    <label>Additional Message</label>
                    <textarea
                      className="form-control"
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      rows="4"
                      placeholder="Any additional information or special requirements..."
                    ></textarea>
                  </div>

                  <div className="btn-box text-center">
                    <button 
                      type="submit" 
                      className={`submit-btn ${isSubmitting ? 'loading' : ''}`}
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <ButtonLoader text="Processing..." />
                      ) : selectedService ? (
                        `Proceed to Payment - ₹${selectedService.price?.toLocaleString()}`
                      ) : (
                        'Submit Application'
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Payment Modal */}
      {showPayment && (
        <div className="payment-modal-overlay">
          <div className="payment-modal" style={{ position: 'relative' }}>
            {isSubmitting && <FormLoader text="Processing payment..." />}
            <div className="payment-header">
              <h3>Payment Confirmation</h3>
              <button 
                className="close-btn" 
                onClick={() => setShowPayment(false)}
                disabled={isSubmitting}
              >
                ×
              </button>
            </div>
            
            <div className="payment-content">
              <div className="payment-summary">
                <div className="service-info">
                  <img 
                    src={selectedService?.image ? `http://localhost:3000${selectedService.image}` : '/images/s1.png'} 
                    alt={selectedService?.name}
                    className="payment-service-img"
                  />
                  <div>
                    <h4>{selectedService?.name}</h4>
                    <p>{selectedService?.city}</p>
                  </div>
                </div>
                
                <div className="payment-details">
                  <div className="payment-row">
                    <span>Service Fee:</span>
                    <span>₹{selectedService?.price?.toLocaleString()}</span>
                  </div>
                  <div className="payment-row">
                    <span>Processing Fee:</span>
                    <span>₹0</span>
                  </div>
                  <div className="payment-row total">
                    <span>Total Amount:</span>
                    <span>₹{selectedService?.price?.toLocaleString()}</span>
                  </div>
                </div>

                <div className="customer-info">
                  <h5>Customer Details:</h5>
                  <p><strong>Name:</strong> {formData.firstName} {formData.lastName}</p>
                  <p><strong>Email:</strong> {formData.email}</p>
                  <p><strong>Phone:</strong> {formData.phone}</p>
                </div>
              </div>
              
              <div className="payment-actions">
                <button 
                  className="btn-cancel" 
                  onClick={() => setShowPayment(false)}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button 
                  className="btn-pay" 
                  onClick={handlePayment}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <ButtonLoader text="Processing Payment..." />
                  ) : (
                    `Pay ₹${selectedService?.price?.toLocaleString()}`
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookingForm;