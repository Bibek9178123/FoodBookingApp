import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import './Menus.css';

const Menus = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState('');
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    id: '',
    name: '',
    price: '',
    description: '',
    category: '',
    image: ''
  });

  const categories = ['Appetizers', 'Main Course', 'Desserts', 'Beverages', 'Salads', 'Soups'];

  useEffect(() => {
    fetchRestaurants();
  }, []);

  useEffect(() => {
    if (selectedRestaurant) {
      fetchMenuItems();
    }
  }, [selectedRestaurant]);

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

  const fetchMenuItems = async () => {
    try {
      const restaurant = restaurants.find(r => r._id === selectedRestaurant);
      if (restaurant && restaurant.menu) {
        setMenuItems(restaurant.menu);
      } else {
        setMenuItems([]);
      }
    } catch (error) {
      console.error('Error fetching menu items:', error);
      setMenuItems([]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedRestaurant) {
      alert('Please select a restaurant first');
      return;
    }

    setSaving(true);
    try {
      const restaurant = restaurants.find(r => r._id === selectedRestaurant);
      let updatedMenu = [...menuItems];

      if (editingItem !== null) {
        // Update existing item
        updatedMenu[editingItem] = {
          ...formData,
          id: parseInt(formData.id) || Date.now(),
          price: parseFloat(formData.price)
        };
      } else {
        // Add new item
        const newItem = {
          ...formData,
          id: Date.now(),
          price: parseFloat(formData.price)
        };
        updatedMenu.push(newItem);
      }

      // Update restaurant with new menu
      const updatedRestaurant = {
        ...restaurant,
        menu: updatedMenu
      };

      await apiService.updateRestaurant(selectedRestaurant, updatedRestaurant);
      
      // Update local state
      setMenuItems(updatedMenu);
      setRestaurants(restaurants.map(r => 
        r._id === selectedRestaurant ? updatedRestaurant : r
      ));

      // Reset form
      resetForm();
      alert(editingItem !== null ? 'Menu item updated successfully!' : 'Menu item added successfully!');
    } catch (error) {
      console.error('Error saving menu item:', error);
      alert('Failed to save menu item');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (index) => {
    const item = menuItems[index];
    setFormData({
      id: item.id.toString(),
      name: item.name,
      price: item.price.toString(),
      description: item.description,
      category: item.category,
      image: item.image
    });
    setEditingItem(index);
    setShowAddForm(true);
  };

  const handleDelete = async (index) => {
    if (!window.confirm('Are you sure you want to delete this menu item?')) {
      return;
    }

    setSaving(true);
    try {
      const restaurant = restaurants.find(r => r._id === selectedRestaurant);
      const updatedMenu = menuItems.filter((_, i) => i !== index);

      const updatedRestaurant = {
        ...restaurant,
        menu: updatedMenu
      };

      await apiService.updateRestaurant(selectedRestaurant, updatedRestaurant);
      
      setMenuItems(updatedMenu);
      setRestaurants(restaurants.map(r => 
        r._id === selectedRestaurant ? updatedRestaurant : r
      ));

      alert('Menu item deleted successfully!');
    } catch (error) {
      console.error('Error deleting menu item:', error);
      alert('Failed to delete menu item');
    } finally {
      setSaving(false);
    }
  };

  const resetForm = () => {
    setFormData({
      id: '',
      name: '',
      price: '',
      description: '',
      category: '',
      image: ''
    });
    setEditingItem(null);
    setShowAddForm(false);
  };

  if (loading) {
    return <div className="loading">Loading restaurants...</div>;
  }

  return (
    <div className="menus-page">
      <div className="page-header">
        <h1>Menu Management</h1>
        <div className="header-actions">
          <select
            value={selectedRestaurant}
            onChange={(e) => setSelectedRestaurant(e.target.value)}
            className="restaurant-select"
          >
            <option value="">Select a restaurant</option>
            {restaurants.map((restaurant) => (
              <option key={restaurant._id} value={restaurant._id}>
                {restaurant.name}
              </option>
            ))}
          </select>
          {selectedRestaurant && (
            <button
              onClick={() => setShowAddForm(true)}
              className="btn-add"
              disabled={saving}
            >
              Add Menu Item
            </button>
          )}
        </div>
      </div>

      {showAddForm && (
        <div className="menu-form-overlay">
          <div className="menu-form">
            <div className="form-header">
              <h3>{editingItem !== null ? 'Edit Menu Item' : 'Add New Menu Item'}</h3>
              <button onClick={resetForm} className="close-btn">×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label>Name *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Price *</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData({...formData, price: e.target.value})}
                    required
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Category *</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    required
                  >
                    <option value="">Select category</option>
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Image URL</label>
                  <input
                    type="url"
                    value={formData.image}
                    onChange={(e) => setFormData({...formData, image: e.target.value})}
                    placeholder="https://example.com/image.jpg"
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  rows="3"
                />
              </div>
              <div className="form-actions">
                <button type="button" onClick={resetForm} className="btn-cancel">
                  Cancel
                </button>
                <button type="submit" className="btn-submit" disabled={saving}>
                  {saving ? 'Saving...' : (editingItem !== null ? 'Update Item' : 'Add Item')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedRestaurant && (
        <div className="menu-items-container">
          <h2>Menu Items for {restaurants.find(r => r._id === selectedRestaurant)?.name}</h2>
          {menuItems.length === 0 ? (
            <div className="empty-menu">
              <p>No menu items found. Add your first menu item!</p>
            </div>
          ) : (
            <div className="menu-items-grid">
              {menuItems.map((item, index) => (
                <div key={item.id} className="menu-item-card">
                  {item.image && (
                    <img src={item.image} alt={item.name} className="menu-item-image" />
                  )}
                  <div className="menu-item-content">
                    <div className="menu-item-header">
                      <h4>{item.name}</h4>
                      <span className="price">₹{item.price}</span>
                    </div>
                    <p className="category">{item.category}</p>
                    <p className="description">{item.description}</p>
                    <div className="menu-item-actions">
                      <button
                        onClick={() => handleEdit(index)}
                        className="btn-edit"
                        disabled={saving}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(index)}
                        className="btn-delete"
                        disabled={saving}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Menus;
