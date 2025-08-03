const mongoose = require('mongoose');
require('dotenv').config();

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/foodbookingapp';

mongoose.connect(MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

// Schemas
const paymentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  bookingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true },
  restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  restaurantName: { type: String, required: true },
  transactionId: { type: String, required: true, unique: true },
  amount: { type: Number, required: true },
  currency: { type: String, default: 'USD' },
  paymentMethod: { 
    type: String, 
    enum: ['credit_card', 'debit_card', 'paypal', 'bank_transfer', 'cash', 'digital_wallet'],
    required: true 
  },
  status: { 
    type: String, 
    enum: ['pending', 'completed', 'failed', 'cancelled', 'refunded'], 
    default: 'completed' 
  },
  description: { type: String },
  refundReason: { type: String },
  refundedAt: { type: Date },
  createdAt: { type: Date, default: Date.now }
});

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  phone: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const restaurantSchema = new mongoose.Schema({
  name: { type: String, required: true },
  image: { type: String, required: true },
  rating: { type: Number, required: true },
  cuisine: { type: String, required: true },
  description: { type: String, required: true },
  location: { type: String, required: true },
  priceRange: { type: String, required: true },
  menu: [{
    id: Number,
    name: String,
    price: Number,
    description: String,
    category: String,
    image: String
  }],
  vegOnly: { type: Boolean, required: true }
});

const bookingSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  restaurantName: { type: String, required: true },
  date: { type: String, required: true },
  time: { type: String, required: true },
  partySize: { type: Number, required: true },
  customerName: { type: String, required: true },
  customerPhone: { type: String, required: true },
  specialRequests: { type: String },
  cart: [{
    id: Number,
    name: String,
    price: Number,
    quantity: Number
  }],
  totalPrice: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['pending', 'approved', 'rejected', 'cancelled'], 
    default: 'pending' 
  },
  createdAt: { type: Date, default: Date.now }
});

const Payment = mongoose.model('Payment', paymentSchema);
const User = mongoose.model('User', userSchema);
const Restaurant = mongoose.model('Restaurant', restaurantSchema);
const Booking = mongoose.model('Booking', bookingSchema);

async function addSamplePayments() {
  try {
    // Get the first user
    const users = await User.find().limit(5);
    if (users.length === 0) {
      console.log('No users found. Please create a user first.');
      return;
    }

    // Get restaurants
    const restaurants = await Restaurant.find().limit(10);
    if (restaurants.length === 0) {
      console.log('No restaurants found. Please add restaurants first.');
      return;
    }

    // Get bookings
    const bookings = await Booking.find().limit(10);
    if (bookings.length === 0) {
      console.log('No bookings found. Please create bookings first.');
      return;
    }

    // Generate sample payment data
    const paymentMethods = ['credit_card', 'debit_card', 'paypal', 'bank_transfer', 'digital_wallet'];
    const statuses = ['completed', 'pending', 'refunded', 'failed'];
    const samplePayments = [];

    // Generate payments for each user
    for (let i = 0; i < Math.min(users.length, 5); i++) {
      const user = users[i];
      const userBookings = bookings.filter(b => b.userId.toString() === user._id.toString());
      
      // Create payments for this user's bookings
      for (let j = 0; j < Math.min(userBookings.length, 3); j++) {
        const booking = userBookings[j];
        const restaurant = restaurants.find(r => r._id.toString() === booking.restaurantId.toString());
        
        if (restaurant) {
          const payment = {
            userId: user._id,
            bookingId: booking._id,
            restaurantId: restaurant._id,
            restaurantName: restaurant.name,
            transactionId: `TXN${Date.now()}${Math.random().toString(36).substr(2, 9)}`,
            amount: parseFloat(booking.totalPrice) || Math.floor(Math.random() * 100) + 20,
            currency: 'USD',
            paymentMethod: paymentMethods[Math.floor(Math.random() * paymentMethods.length)],
            status: statuses[Math.floor(Math.random() * statuses.length)],
            description: `Payment for booking at ${restaurant.name}`,
            createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000) // Random date within last 30 days
          };
          
          // Add refund reason if status is refunded
          if (payment.status === 'refunded') {
            payment.refundReason = 'Customer requested refund';
            payment.refundedAt = new Date();
          }
          
          samplePayments.push(payment);
        }
      }
    }

    // Add additional sample payments for variety
    for (let i = 0; i < 10; i++) {
      const user = users[Math.floor(Math.random() * users.length)];
      const restaurant = restaurants[Math.floor(Math.random() * restaurants.length)];
      const booking = bookings[Math.floor(Math.random() * bookings.length)];
      
      const payment = {
        userId: user._id,
        bookingId: booking._id,
        restaurantId: restaurant._id,
        restaurantName: restaurant.name,
        transactionId: `TXN${Date.now()}${Math.random().toString(36).substr(2, 9)}`,
        amount: Math.floor(Math.random() * 150) + 25,
        currency: 'USD',
        paymentMethod: paymentMethods[Math.floor(Math.random() * paymentMethods.length)],
        status: statuses[Math.floor(Math.random() * statuses.length)],
        description: `Payment for order at ${restaurant.name}`,
        createdAt: new Date(Date.now() - Math.random() * 60 * 24 * 60 * 60 * 1000) // Random date within last 60 days
      };
      
      // Add refund reason if status is refunded
      if (payment.status === 'refunded') {
        payment.refundReason = 'Customer requested refund';
        payment.refundedAt = new Date();
      }
      
      samplePayments.push(payment);
    }

    // Clear existing payments
    await Payment.deleteMany({});
    console.log('Cleared existing payments');

    // Insert sample payments
    const insertedPayments = await Payment.insertMany(samplePayments);
    console.log(`Added ${insertedPayments.length} sample payments`);

    // Display summary
    console.log('\nPayment Summary:');
    console.log(`- Total payments: ${insertedPayments.length}`);
    console.log(`- Completed: ${insertedPayments.filter(p => p.status === 'completed').length}`);
    console.log(`- Pending: ${insertedPayments.filter(p => p.status === 'pending').length}`);
    console.log(`- Refunded: ${insertedPayments.filter(p => p.status === 'refunded').length}`);
    console.log(`- Failed: ${insertedPayments.filter(p => p.status === 'failed').length}`);

  } catch (error) {
    console.error('Error adding sample payments:', error);
  } finally {
    mongoose.connection.close();
  }
}

addSamplePayments();
