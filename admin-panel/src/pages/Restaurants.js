import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { apiService } from '../services/api';
import './Restaurants.css';

const Restaurants = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchRestaurants();
  }, []);

  const fetchRestaurants = async () => {
    try {
      const response = await apiService.getAllRestaurants();
      setRestaurants(response.data);
    } catch (error) {
      console.error('Error fetching restaurants:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteRestaurant = async (id) => {
    if (window.confirm('Are you sure you want to delete this restaurant?')) {
      try {
        await apiService.deleteRestaurant(id);
        setRestaurants(restaurants.filter(restaurant => restaurant._id !== id));
      } catch (error) {
        console.error('Error deleting restaurant:', error);
        alert('Failed to delete restaurant');
      }
    }
  };

  const filteredRestaurants = restaurants.filter(restaurant =>
    restaurant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    restaurant.cuisine.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return <div className="loading">Loading restaurants...</div>;
  }

  return (
    <div className="restaurants-page">
      <div className="page-header">
        <h1>Restaurants Management</h1>
        <div className="header-actions">
          <input
            type="text"
            placeholder="Search restaurants..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <Link to="/add-restaurant" className="btn-primary">
            Add Restaurant
          </Link>
        </div>
      </div>

      <div className="restaurants-container">
        <table className="restaurants-table">
          <thead>
            <tr>
              <th>Image</th>
              <th>Name</th>
              <th>Cuisine</th>
              <th>Location</th>
              <th>Rating</th>
              <th>Price Range</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredRestaurants.map((restaurant) => (
              <tr key={restaurant._id}>
                <td>
                  <img 
                    src={restaurant.image} 
                    alt={restaurant.name} 
                    className="restaurant-image"
                  />
                </td>
                <td>{restaurant.name}</td>
                <td>{restaurant.cuisine}</td>
                <td>{restaurant.location}</td>
                <td>{restaurant.rating}</td>
                <td>{restaurant.priceRange}</td>
                <td>
                  <div className="action-buttons">
                    <Link 
                      to={`/edit-restaurant/${restaurant._id}`}
                      className="btn-secondary"
                    >
                      Edit
                    </Link>
                    <button 
                      onClick={() => deleteRestaurant(restaurant._id)}
                      className="btn-danger"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Restaurants;
