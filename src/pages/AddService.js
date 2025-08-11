import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Swal from 'sweetalert2';
import { getCurrentUser } from '../utils/auth';
import './AddService.css';

const AddService = () => {
  const [formData, setFormData] = useState({
    service_name: '',
    description: '',
    city: '',
    service_image: null,
    service_price: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imagePreview, setImagePreview] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  useEffect(() => {
    const user = getCurrentUser();
    if (!user) {
      Swal.fire({
        title: 'Access Denied',
        text: 'Please login to access this page',
        icon: 'warning',
        confirmButtonText: 'OK'
      }).then(() => {
        navigate('/login');
      });
      return;
    }

    if (user.role !== 'admin') {
      Swal.fire({
        title: 'Access Denied',
        text: 'You do not have permission to access this page',
        icon: 'error',
        confirmButtonText: 'OK'
      }).then(() => {
        navigate('/');
      });
      return;
    }

    setIsAdmin(true);
    setIsLoading(false);
  }, [navigate]);

  const handleFileChange = (e) => {
    // Prevent form submission
    e.preventDefault();
    e.stopPropagation();
    
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
    if (!allowedTypes.includes(file.type)) {
      Swal.fire({
        title: 'Invalid File Type',
        text: 'Please select a valid image file (JPEG, PNG, GIF)',
        icon: 'error',
        confirmButtonText: 'OK'
      });
      e.target.value = ''; // Clear the input
      return;
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB in bytes
    if (file.size > maxSize) {
      Swal.fire({
        title: 'File Too Large',
        text: 'Please select an image smaller than 5MB',
        icon: 'error',
        confirmButtonText: 'OK'
      });
      e.target.value = ''; // Clear the input
      return;
    }

    // Create preview
    const reader = new FileReader();
    reader.onload = (event) => {
      setImagePreview(event.target.result);
    };
    reader.readAsDataURL(file);

    // Store the file in form data
    setFormData(prev => ({
      ...prev,
      service_image: file
    }));
  };

  const validateForm = () => {
    if (!formData.service_name.trim()) {
      Swal.fire({
        title: 'Missing Service Name',
        text: 'Please enter a service name',
        icon: 'error',
        confirmButtonText: 'OK'
      });
      return false;
    }

    if (!formData.description.trim()) {
      Swal.fire({
        title: 'Missing Description',
        text: 'Please enter a service description',
        icon: 'error',
        confirmButtonText: 'OK'
      });
      return false;
    }

    if (!formData.city.trim()) {
      Swal.fire({
        title: 'Missing City',
        text: 'Please enter a city',
        icon: 'error',
        confirmButtonText: 'OK'
      });
      return false;
    }

    if (!formData.service_price || formData.service_price <= 0) {
      Swal.fire({
        title: 'Invalid Price',
        text: 'Please enter a valid service price',
        icon: 'error',
        confirmButtonText: 'OK'
      });
      return false;
    }

    if (!formData.service_image) {
      Swal.fire({
        title: 'Missing Image',
        text: 'Please select a service image',
        icon: 'error',
        confirmButtonText: 'OK'
      });
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      // Create FormData for file upload
      const submitData = new FormData();
      submitData.append('service_name', formData.service_name.trim());
      submitData.append('description', formData.description.trim());
      submitData.append('city', formData.city.trim());
      submitData.append('service_price', formData.service_price);
      submitData.append('service_image', formData.service_image);

      const response = await axios.post('http://localhost:3000/api/services', submitData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data.success) {
        Swal.fire({
          title: 'Success!',
          text: 'Service added successfully!',
          icon: 'success',
          confirmButtonText: 'OK'
        }).then(() => {
          // Reset form
          setFormData({
            service_name: '',
            description: '',
            city: '',
            service_image: null,
            service_price: ''
          });
          setImagePreview('');
          
          // Clear file input
          const fileInput = document.getElementById('service_image');
          if (fileInput) {
            fileInput.value = '';
          }
        });
      } else {
        throw new Error(response.data.message || 'Failed to add service');
      }
    } catch (error) {
      console.error('Service submission error:', error);
      
      const errorMessage = error.response?.data?.message || error.message || 'Failed to add service. Please try again.';
      
      Swal.fire({
        title: 'Error',
        text: errorMessage,
        icon: 'error',
        confirmButtonText: 'OK'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return null; // Return null while redirecting
  }

  return (
    <div className="add-service-page">
      <div className="add-service-container">
        <div className="row align-items-center min-vh-100">
          {/* Left: Image and overlay */}
          <div className="col-lg-6 add-service-image-section">
            <div className="add-service-image">
              <img src="/images/hero-bg.jpg" alt="Add Service Background" />
              <div className="add-service-overlay">
                <div className="add-service-content">
                  <h2>Add a New Service</h2>
                  <p>Expand your offerings by adding a new service to Viseas. Fill out the form and help more people with your expertise!</p>
                  <div className="benefits-list">
                    <div className="benefit-item">
                      <i className="fa fa-plus-circle"></i>
                      <span>Grow your business</span>
                    </div>
                    <div className="benefit-item">
                      <i className="fa fa-globe"></i>
                      <span>Reach more clients</span>
                    </div>
                    <div className="benefit-item">
                      <i className="fa fa-cogs"></i>
                      <span>Easy service management</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Right: Form */}
          <div className="col-lg-6 add-service-form-section">
            <div className="add-service-form-container">
              <div className="add-service-header">
                <h1>Add Service</h1>
                <p>Fill in the details to add a new service</p>
              </div>
              
              <form onSubmit={handleSubmit} className="add-service-form" encType="multipart/form-data">
                <div className="form-group">
                  <label htmlFor="service_name">Service Name</label>
                  <div className="input-group">
                    <i className="fa fa-briefcase input-icon"></i>
                    <input
                      type="text"
                      id="service_name"
                      name="service_name"
                      className="form-control"
                      placeholder="Enter service name"
                      value={formData.service_name}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="description">Description</label>
                  <div className="input-group">
                    <i className="fa fa-align-left input-icon"></i>
                    <textarea
                      id="description"
                      name="description"
                      className="form-control"
                      placeholder="Enter service description"
                      value={formData.description}
                      onChange={handleChange}
                      required
                      rows={3}
                    ></textarea>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="city">City</label>
                  <div className="input-group">
                    <i className="fa fa-map-marker input-icon"></i>
                    <input
                      type="text"
                      id="city"
                      name="city"
                      className="form-control"
                      placeholder="Enter city"
                      value={formData.city}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="service_price">Service Price ($)</label>
                  <div className="input-group">
                    <i className="fa fa-money input-icon"></i>
                    <input
                      type="number"
                      id="service_price"
                      name="service_price"
                      className="form-control"
                      placeholder="Enter price"
                      value={formData.service_price}
                      onChange={handleChange}
                      required
                      min="0"
                      step="0.01"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="service_image">Service Image</label>
                  <div className="input-group">
                    <i className="fa fa-image input-icon"></i>
                    <input
                      type="file"
                      id="service_image"
                      name="service_image"
                      className="form-control"
                      accept="image/*"
                      onChange={handleFileChange}
                      required
                    />
                  </div>
                  <small className="form-text text-muted">
                    Supported formats: JPEG, PNG, GIF. Max size: 5MB
                  </small>
                  
                  {imagePreview && (
                    <div className="image-preview">
                      <img src={imagePreview} alt="Service Preview" />
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  className={`add-service-btn ${isSubmitting ? 'loading' : ''}`}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <span className="loading-spinner"></span>
                      Adding Service...
                    </>
                  ) : (
                    'Add Service'
                  )}
                </button>

                <div className="services-link">
                  <p>Want to see all services? <Link to="/services">View Services</Link></p>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddService;