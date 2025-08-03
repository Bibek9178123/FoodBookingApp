import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { apiService } from '../services/api';
import './AddRestaurant.css';

const EditRestaurant = () => {
  const { id } = useParams();
  const [formData, setFormData] = useState({
    name: '',
    cuisine: '',
    location: '',
    priceRange: '',
    image: '',
    description: '',
    rating: null,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchRestaurant();
  }, [id]);

  const fetchRestaurant = async () => {
    try {
      const response = await apiService.getAllRestaurants();
      const restaurant = response.data.find(r => r._id === id);
      if (restaurant) {
        setFormData(restaurant);
      }
    } catch (err) {
      console.error('Error fetching restaurant:', err);
      setError('Failed to fetch restaurant data.');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.cuisine || !formData.location) {
      setError('Please fill in all required fields.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await apiService.updateRestaurant(id, formData);
      navigate('/restaurants');
    } catch (err) {
      console.error('Error updating restaurant:', err);
      setError('Failed to update restaurant.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-restaurant-page">
      <h1>Edit Restaurant</h1>
      <form className="restaurant-form" onSubmit={handleSubmit}>
        {error && <div className="error-message">{error}</div>}
        <div className="form-group">
          <label htmlFor="name">Name</label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
          />
        </div>
        <div className="form-group">
          <label htmlFor="cuisine">Cuisine</label>
          <input
            type="text"
            id="cuisine"
            name="cuisine"
            value={formData.cuisine}
            onChange={handleChange}
          />
        </div>
        <div className="form-group">
          <label htmlFor="location">Location</label>
          <input
            type="text"
            id="location"
            name="location"
            value={formData.location}
            onChange={handleChange}
          />
        </div>
        <div className="form-group">
          <label htmlFor="priceRange">Price Range</label>
          <input
            type="text"
            id="priceRange"
            name="priceRange"
            value={formData.priceRange}
            onChange={handleChange}
          />
        </div>
        <div className="form-group">
          <label htmlFor="image">Image URL</label>
          <input
            type="text"
            id="image"
            name="image"
            value={formData.image}
            onChange={handleChange}
          />
        </div>
        <div className="form-group">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
          ></textarea>
        </div>
        <div className="form-group">
          <label htmlFor="rating">Rating</label>
          <input
            type="number"
            id="rating"
            name="rating"
            min="0"
            max="5"
            step="0.1"
            value={formData.rating || ''}
            onChange={handleChange}
          />
        </div>
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Updating...' : 'Update Restaurant'}
        </button>
      </form>
    </div>
  );
};

export default EditRestaurant;
