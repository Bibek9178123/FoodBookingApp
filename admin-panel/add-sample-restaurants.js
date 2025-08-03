const axios = require('axios');

// Sample restaurant data
const sampleRestaurants = [
  {
    name: "Pizza Palace",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400",
    rating: 4.5,
    cuisine: "Italian",
    description: "Authentic Italian pizza with fresh ingredients and wood-fired oven.",
    location: "Downtown, City Center",
    priceRange: "$$",
    menu: [
      {
        id: 1,
        name: "Margherita Pizza",
        price: 12.99,
        description: "Classic tomato sauce, mozzarella, and fresh basil",
        category: "Pizza",
        image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=300"
      },
      {
        id: 2,
        name: "Pepperoni Pizza",
        price: 14.99,
        description: "Pepperoni, mozzarella, and tomato sauce",
        category: "Pizza",
        image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=300"
      }
    ]
  },
  {
    name: "Sushi Garden",
    image: "https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=400",
    rating: 4.8,
    cuisine: "Japanese",
    description: "Fresh sushi and traditional Japanese dishes in a modern setting.",
    location: "Uptown, Business District",
    priceRange: "$$$",
    menu: [
      {
        id: 1,
        name: "Salmon Sashimi",
        price: 18.99,
        description: "Fresh salmon sashimi with wasabi and pickled ginger",
        category: "Sashimi",
        image: "https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=300"
      },
      {
        id: 2,
        name: "California Roll",
        price: 8.99,
        description: "Crab, avocado, and cucumber roll",
        category: "Rolls",
        image: "https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?w=300"
      }
    ]
  },
  {
    name: "Burger Junction",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400",
    rating: 4.2,
    cuisine: "American",
    description: "Gourmet burgers with premium ingredients and hand-cut fries.",
    location: "Westside, Mall Area",
    priceRange: "$$",
    menu: [
      {
        id: 1,
        name: "Classic Cheeseburger",
        price: 11.99,
        description: "Beef patty, cheese, lettuce, tomato, and special sauce",
        category: "Burgers",
        image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=300"
      },
      {
        id: 2,
        name: "BBQ Bacon Burger",
        price: 13.99,
        description: "Beef patty, bacon, BBQ sauce, onion rings, and cheese",
        category: "Burgers",
        image: "https://images.unsplash.com/photo-1553979459-d2229ba7433a?w=300"
      }
    ]
  }
];

// Function to add restaurants to database
async function addRestaurants() {
  try {
    console.log('Adding sample restaurants to database...');
    
    for (const restaurant of sampleRestaurants) {
      try {
        const response = await axios.post('http://localhost:5000/api/admin/restaurants', restaurant, {
          headers: {
            'Content-Type': 'application/json'
          }
        });
        console.log(`✓ Added restaurant: ${restaurant.name}`);
      } catch (error) {
        console.error(`✗ Error adding ${restaurant.name}:`, error.response?.data?.message || error.message);
      }
    }
    
    console.log('\nSample restaurants added successfully!');
    console.log('You can now view them in your admin panel at: http://localhost:3001/restaurants');
    
  } catch (error) {
    console.error('Error adding restaurants:', error.message);
  }
}

// Run the function
addRestaurants();
