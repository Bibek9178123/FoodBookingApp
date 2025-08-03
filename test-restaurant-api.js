const axios = require('axios');

// Test the restaurant API
async function testRestaurantAPI() {
  try {
    console.log('Testing restaurant API...');
    
    // Test GET restaurants
    const response = await axios.get('http://localhost:5000/api/restaurants');
    console.log(`✅ API Response: ${response.data.length} restaurants found`);
    
    // Display restaurants
    response.data.forEach((restaurant, index) => {
      console.log(`${index + 1}. ${restaurant.name} - ${restaurant.cuisine} (${restaurant.rating}⭐)`);
    });
    
    console.log('\n✅ Restaurant API is working correctly!');
  } catch (error) {
    console.error('❌ Error testing restaurant API:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
  }
}

testRestaurantAPI();
