import React from 'react';
import './Destinations.css';

const Destinations = () => {
  const countries = [
    {
      id: 1,
      name: 'France',
      image: '/images/c1.jpg',
      description: 'Experience the romance and culture of France'
    },
    {
      id: 2,
      name: 'Canada',
      image: '/images/c2.jpg',
      description: 'Discover the natural beauty of Canada'
    },
    {
      id: 3,
      name: 'United States',
      image: '/images/c3.jpg',
      description: 'Explore the land of opportunities'
    },
    {
      id: 4,
      name: 'New Zealand',
      image: '/images/c4.jpg',
      description: 'Adventure awaits in New Zealand'
    },
    {
      id: 5,
      name: 'Australia',
      image: '/images/c5.jpg',
      description: 'Experience the Australian lifestyle'
    },
    {
      id: 6,
      name: 'Spain',
      image: '/images/c6.jpg',
      description: 'Immerse yourself in Spanish culture'
    }
  ];

  return (
    <div className="destinations-page">
      {/* Country Section */}
      <section className="country_section layout_padding">
        <div className="container">
          <div className="heading_container heading_center">
            <h2>CHOOSE YOUR DESTINATION</h2>
            <p>Select the country you want to apply visa for and start your journey</p>
          </div>
          <div className="countries-grid">
            {countries.map((country) => (
              <div key={country.id} className="country-card">
                <div className="country-image">
                  <img src={country.image} alt={country.name} />
                  <div className="country-overlay">
                    <div className="country-content">
                      <h3 className="country-name">{country.name}</h3>
                      <p className="country-description">{country.description}</p>
                      <button className="btn btn-primary" type='submit'>Apply Now</button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Destinations;