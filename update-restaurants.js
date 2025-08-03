const axios = require('axios');

// Update existing restaurants with vegOnly field
async function updateRestaurants() {
  try {
    console.log('Updating restaurants with vegOnly field...');
    
    // Get all restaurants
    const response = await axios.get('http://localhost:5000/api/restaurants');
    const restaurants = response.data;
    
    // Update each restaurant with vegOnly field
    for (const restaurant of restaurants) {
      try {
        // Set vegOnly based on cuisine type (just for demo purposes)
        const vegOnly = restaurant.cuisine.toLowerCase().includes('veg') || 
                       restaurant.cuisine.toLowerCase().includes('indian') ||
                       restaurant.name.toLowerCase().includes('veg');
        
        // Update the restaurant
        await axios.put(`http://localhost:5000/api/restaurants/${restaurant._id}`, {
          ...restaurant,
          vegOnly: vegOnly
        });
        
        console.log(`✓ Updated ${restaurant.name} - vegOnly: ${vegOnly}`);
      } catch (error) {
        console.error(`✗ Error updating ${restaurant.name}:`, error.message);
      }
    }
    
    console.log('\n✅ All restaurants updated successfully!');
  } catch (error) {
    console.error('❌ Error updating restaurants:', error.message);
  }
}

updateRestaurants();
