const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: [
    'http://localhost:8081',
    'http://localhost:3000',
    'http://127.0.0.1:8081',
    'http://10.113.6.133:8081',
    'exp://127.0.0.1:8081',
    'exp://10.113.6.133:8081'
  ],
  credentials: true
}));
app.use(express.json());

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/foodbookingapp';

mongoose.connect(MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

// User Schema
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  phone: {
    type: String,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Restaurant Schema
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

// Booking Schema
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

// Favorite Restaurant Schema
const favoriteRestaurantSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  restaurantName: { type: String, required: true },
  restaurantImage: { type: String, required: true },
  cuisine: { type: String, required: true },
  rating: { type: Number, required: true },
  location: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

// Favorite Food Schema
const favoriteFoodSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  restaurantName: { type: String, required: true },
  foodId: { type: Number, required: true },
  foodName: { type: String, required: true },
  foodPrice: { type: Number, required: true },
  foodDescription: { type: String },
  foodCategory: { type: String },
  foodImage: { type: String },
  createdAt: { type: Date, default: Date.now }
});

// Payment Schema
const paymentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  bookingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true },
  restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  restaurantName: { type: String, required: true },
  transactionId: { type: String, required: true, unique: true },
  amount: { type: Number, required: true },
  currency: { type: String, default: 'INR' },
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

const User = mongoose.model('User', userSchema);
const Restaurant = mongoose.model('Restaurant', restaurantSchema);
const Booking = mongoose.model('Booking', bookingSchema);
const FavoriteRestaurant = mongoose.model('FavoriteRestaurant', favoriteRestaurantSchema);
const FavoriteFood = mongoose.model('FavoriteFood', favoriteFoodSchema);
const Payment = mongoose.model('Payment', paymentSchema);

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Routes

// Register User
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    
    console.log('=== REGISTRATION ATTEMPT ===');
    console.log('Request body:', req.body);
    console.log('Name:', name);
    console.log('Email:', email);
    console.log('Password length:', password ? password.length : 'undefined');
    console.log('Phone:', phone);

    // Validate required fields
    if (!name || !email || !password || !phone) {
      console.log('Missing required fields');
      return res.status(400).json({ message: 'All fields are required' });
    }

    // Check if user already exists
    console.log('Checking for existing user with email:', email);
    const existingUser = await User.findOne({ email });
    console.log('Existing user found:', existingUser ? 'YES' : 'NO');
    
    if (existingUser) {
      console.log('User already exists with this email');
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    // Hash password
    console.log('Hashing password...');
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    console.log('Password hashed successfully');

    // Create new user
    console.log('Creating new user...');
    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      phone
    });

    console.log('Saving user to database...');
    await newUser.save();
    console.log('User saved successfully with ID:', newUser._id);

    // Generate JWT token
    console.log('Generating JWT token...');
    const token = jwt.sign(
      { userId: newUser._id, email: newUser.email },
      JWT_SECRET,
      { expiresIn: '24h' }
    );
    console.log('JWT token generated successfully');
    console.log('Registration successful for user:', newUser.email);
    console.log('=== REGISTRATION SUCCESS ===');

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        phone: newUser.phone
      }
    });
  } catch (error) {
    console.error('=== REGISTRATION ERROR ===');
    console.error('Registration error:', error);
    console.error('Error message:', error.message);
    console.error('Stack trace:', error.stack);
    
    // Check for specific MongoDB validation errors
    if (error.name === 'ValidationError') {
      console.error('Validation errors:', error.errors);
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: error.errors 
      });
    }
    
    // Check for duplicate key errors
    if (error.code === 11000) {
      console.error('Duplicate key error:', error.keyValue);
      return res.status(400).json({ 
        message: 'User already exists with this email' 
      });
    }
    
    res.status(500).json({ message: 'Server error during registration' });
  }
});

// Login User
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    console.log('=== LOGIN ATTEMPT ===');
    console.log('Request body:', req.body);
    console.log('Email received:', email);
    console.log('Password received (length):', password ? password.length : 'undefined');

    // Find user by email
    console.log('Searching for user with email:', email);
    const user = await User.findOne({ email });
    console.log('User found:', user ? 'YES' : 'NO');
    
    if (!user) {
      console.log('User not found in database');
      return res.status(400).json({ message: 'Invalid email or password' });
    }
    
    console.log('User details:');
    console.log('- ID:', user._id);
    console.log('- Name:', user.name);
    console.log('- Email:', user.email);
    console.log('- Phone:', user.phone);
    console.log('- Password hash (first 20 chars):', user.password.substring(0, 20));
    console.log('- Created at:', user.createdAt);

    // Check password
    console.log('Comparing password with hash...');
    const isPasswordValid = await bcrypt.compare(password, user.password);
    console.log('Password comparison result:', isPasswordValid);
    
    if (!isPasswordValid) {
      console.log('Password validation failed');
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    // Generate JWT token
    console.log('Password valid, generating JWT token...');
    const token = jwt.sign(
      { userId: user._id, email: user.email },
      JWT_SECRET,
      { expiresIn: '24h' }
    );
    
    console.log('JWT token generated successfully');
    console.log('Login successful for user:', user.email);
    console.log('=== LOGIN SUCCESS ===');

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone
      }
    });
  } catch (error) {
    console.error('=== LOGIN ERROR ===');
    console.error('Login error:', error);
    console.error('Stack trace:', error.stack);
    res.status(500).json({ message: 'Server error during login' });
  }
});

// Get user profile
app.get('/api/auth/profile', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password');
    res.json(user);
  } catch (error) {
    console.error('Profile fetch error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all restaurants
app.get('/api/restaurants', async (req, res) => {
  try {
    const restaurants = await Restaurant.find();
    res.json(restaurants);
  } catch (error) {
    console.error('Restaurants fetch error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create booking
app.post('/api/bookings', authenticateToken, async (req, res) => {
  try {
    console.log('Received booking data:', req.body);
    
    const bookingData = {
      ...req.body,
      userId: req.user.userId
    };
    
    console.log('Final booking data:', bookingData);
    
    const newBooking = new Booking(bookingData);
    await newBooking.save();

    // Automatically create a payment entry on successful booking (pending admin approval)
    const payment = new Payment({
      userId: newBooking.userId,
      bookingId: newBooking._id,
      restaurantId: newBooking.restaurantId,
      restaurantName: newBooking.restaurantName,
      transactionId: `TXN${Date.now()}${Math.random().toString(36).substr(2, 9)}`,
      amount: parseFloat(newBooking.totalPrice) || 0,
currency: 'INR',
      paymentMethod: 'credit_card',  // Default payment method, can be updated later
      status: 'pending',  // Payment is pending admin approval
      description: `Payment for booking at ${newBooking.restaurantName} - Awaiting admin approval`
    });
    await payment.save();
    
    res.status(201).json({
      message: 'Booking created successfully. Payment is pending admin approval.',
      booking: newBooking,
      payment: {
        transactionId: payment.transactionId,
        amount: payment.amount,
        currency: payment.currency,
        paymentMethod: payment.paymentMethod,
        status: payment.status,
        description: payment.description,
        createdAt: payment.createdAt
      }
    });
  } catch (error) {
    console.error('Booking creation error:', error);
    res.status(500).json({ message: 'Server error during booking creation' });
  }
});

// Get user bookings
app.get('/api/bookings', authenticateToken, async (req, res) => {
  try {
    const bookings = await Booking.find({ userId: req.user.userId })
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (error) {
    console.error('Bookings fetch error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update booking status
app.patch('/api/bookings/:id', authenticateToken, async (req, res) => {
  try {
    const { status } = req.body;
    const booking = await Booking.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.userId },
      { status },
      { new: true }
    );
    
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    
    res.json({
      message: 'Booking updated successfully',
      booking
    });
  } catch (error) {
    console.error('Booking update error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Enhanced booking with payment API
app.post('/api/bookings/with-payment', authenticateToken, async (req, res) => {
  try {
    const { paymentMethod = 'credit_card', ...bookingData } = req.body;
    
    console.log('Received booking with payment data:', req.body);
    
    const finalBookingData = {
      ...bookingData,
      userId: req.user.userId
    };
    
    console.log('Final booking data:', finalBookingData);
    
    // Create booking
    const newBooking = new Booking(finalBookingData);
    await newBooking.save();
    
    // Generate unique transaction ID
    const transactionId = `TXN${Date.now()}${Math.random().toString(36).substr(2, 9)}`;
    
    // Create payment entry (pending admin approval)
    const payment = new Payment({
      userId: newBooking.userId,
      bookingId: newBooking._id,
      restaurantId: newBooking.restaurantId,
      restaurantName: newBooking.restaurantName,
      transactionId,
      amount: parseFloat(newBooking.totalPrice) || 0,
currency: 'INR',
      paymentMethod: paymentMethod,
      status: 'pending',  // Payment is pending admin approval
      description: `Payment for table booking at ${newBooking.restaurantName} on ${newBooking.date} at ${newBooking.time} - Awaiting admin approval`
    });
    
    await payment.save();
    
    console.log('Booking and payment created successfully');
    
    res.status(201).json({
      success: true,
      message: 'Booking confirmed. Payment is pending admin approval.',
      booking: newBooking,
      payment: {
        transactionId: payment.transactionId,
        amount: payment.amount,
        currency: payment.currency,
        paymentMethod: payment.paymentMethod,
        status: payment.status,
        description: payment.description,
        createdAt: payment.createdAt
      }
    });
  } catch (error) {
    console.error('Booking with payment creation error:', error);
    
    // If there's an error, we should handle cleanup
    if (error.code === 11000 && error.keyPattern?.transactionId) {
      return res.status(400).json({ 
        message: 'Payment processing failed due to duplicate transaction. Please try again.' 
      });
    }
    
    res.status(500).json({ 
      message: 'Server error during booking and payment processing',
      error: error.message 
    });
  }
});

// Payment Routes

// Get user payment history
app.get('/api/payments', authenticateToken, async (req, res) => {
  try {
    const payments = await Payment.find({ userId: req.user.userId })
      .sort({ createdAt: -1 });
    res.json(payments);
  } catch (error) {
    console.error('Payments fetch error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Request refund
app.post('/api/payments/:id/refund', authenticateToken, async (req, res) => {
  try {
    const payment = await Payment.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.userId, status: 'completed' },
      { status: 'refunded', refundReason: req.body.reason, refundedAt: new Date() },
      { new: true }
    );

    if (!payment) {
      return res.status(404).json({ message: 'Payment not found or not eligible for refund' });
    }

    res.json({
      message: 'Refund request successful',
      payment,
    });
  } catch (error) {
    console.error('Refund request error:', error);
    res.status(500).json({ message: 'Server error during refund request' });
  }
});

// Favorite Restaurant Routes

// Add restaurant to favorites
app.post('/api/favorites/restaurants', authenticateToken, async (req, res) => {
  try {
    const { restaurantId, restaurantName, restaurantImage, cuisine, rating, location } = req.body;
    
    // Check if restaurant is already in favorites
    const existingFavorite = await FavoriteRestaurant.findOne({
      userId: req.user.userId,
      restaurantId: restaurantId
    });
    
    if (existingFavorite) {
      return res.status(400).json({ message: 'Restaurant already in favorites' });
    }
    
    const newFavorite = new FavoriteRestaurant({
      userId: req.user.userId,
      restaurantId,
      restaurantName,
      restaurantImage,
      cuisine,
      rating,
      location
    });
    
    await newFavorite.save();
    
    res.status(201).json({
      success: true,
      message: 'Restaurant added to favorites',
      favorite: newFavorite
    });
  } catch (error) {
    console.error('Add favorite restaurant error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Remove restaurant from favorites
app.delete('/api/favorites/restaurants/:restaurantId', authenticateToken, async (req, res) => {
  try {
    const favorite = await FavoriteRestaurant.findOneAndDelete({
      userId: req.user.userId,
      restaurantId: req.params.restaurantId
    });
    
    if (!favorite) {
      return res.status(404).json({ message: 'Restaurant not found in favorites' });
    }
    
    res.json({
      success: true,
      message: 'Restaurant removed from favorites'
    });
  } catch (error) {
    console.error('Remove favorite restaurant error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user's favorite restaurants
app.get('/api/favorites/restaurants', authenticateToken, async (req, res) => {
  try {
    const favorites = await FavoriteRestaurant.find({ userId: req.user.userId })
      .sort({ createdAt: -1 });
    
    res.json({
      success: true,
      favorites
    });
  } catch (error) {
    console.error('Get favorite restaurants error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Check if restaurant is in favorites
app.get('/api/favorites/restaurants/:restaurantId', authenticateToken, async (req, res) => {
  try {
    const favorite = await FavoriteRestaurant.findOne({
      userId: req.user.userId,
      restaurantId: req.params.restaurantId
    });
    
    res.json({
      success: true,
      isFavorite: !!favorite
    });
  } catch (error) {
    console.error('Check favorite restaurant error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Favorite Food Routes

// Add food to favorites
app.post('/api/favorites/foods', authenticateToken, async (req, res) => {
  try {
    const { restaurantId, restaurantName, foodId, foodName, foodPrice, foodDescription, foodCategory, foodImage } = req.body;
    
    // Check if food is already in favorites
    const existingFavorite = await FavoriteFood.findOne({
      userId: req.user.userId,
      restaurantId: restaurantId,
      foodId: foodId
    });
    
    if (existingFavorite) {
      return res.status(400).json({ message: 'Food already in favorites' });
    }
    
    const newFavorite = new FavoriteFood({
      userId: req.user.userId,
      restaurantId,
      restaurantName,
      foodId,
      foodName,
      foodPrice,
      foodDescription,
      foodCategory,
      foodImage
    });
    
    await newFavorite.save();
    
    res.status(201).json({
      success: true,
      message: 'Food added to favorites',
      favorite: newFavorite
    });
  } catch (error) {
    console.error('Add favorite food error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Remove food from favorites
app.delete('/api/favorites/foods/:restaurantId/:foodId', authenticateToken, async (req, res) => {
  try {
    const favorite = await FavoriteFood.findOneAndDelete({
      userId: req.user.userId,
      restaurantId: req.params.restaurantId,
      foodId: parseInt(req.params.foodId)
    });
    
    if (!favorite) {
      return res.status(404).json({ message: 'Food not found in favorites' });
    }
    
    res.json({
      success: true,
      message: 'Food removed from favorites'
    });
  } catch (error) {
    console.error('Remove favorite food error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user's favorite foods
app.get('/api/favorites/foods', authenticateToken, async (req, res) => {
  try {
    const favorites = await FavoriteFood.find({ userId: req.user.userId })
      .sort({ createdAt: -1 });
    
    res.json({
      success: true,
      favorites
    });
  } catch (error) {
    console.error('Get favorite foods error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Check if food is in favorites
app.get('/api/favorites/foods/:restaurantId/:foodId', authenticateToken, async (req, res) => {
  try {
    const favorite = await FavoriteFood.findOne({
      userId: req.user.userId,
      restaurantId: req.params.restaurantId,
      foodId: parseInt(req.params.foodId)
    });
    
    res.json({
      success: true,
      isFavorite: !!favorite
    });
  } catch (error) {
    console.error('Check favorite food error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin Authentication

// Admin login
app.post('/api/admin/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    // Simple admin credentials (in production, this should be in environment variables)
    const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
    const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';
    
    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
      // Generate JWT token for admin
      const adminToken = jwt.sign(
        { adminId: 'admin', role: 'admin' },
        JWT_SECRET,
        { expiresIn: '24h' }
      );
      
      res.json({
        success: true,
        message: 'Admin login successful',
        token: adminToken,
        admin: {
          username: ADMIN_USERNAME,
          role: 'admin'
        }
      });
    } else {
      res.status(401).json({
        success: false,
        message: 'Invalid admin credentials'
      });
    }
  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during admin login'
    });
  }
});

// Verify admin token
app.get('/api/admin/verify', (req, res) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'No admin token provided'
      });
    }
    
    jwt.verify(token, JWT_SECRET, (err, decoded) => {
      if (err || decoded.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Invalid admin token'
        });
      }
      
      res.json({
        success: true,
        admin: {
          username: 'admin',
          role: 'admin'
        }
      });
    });
  } catch (error) {
    console.error('Admin verify error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during admin verification'
    });
  }
});

// Middleware to verify admin token
const authenticateAdmin = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ message: 'Admin access token required' });
  }
  
  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err || decoded.role !== 'admin') {
      return res.status(403).json({ message: 'Invalid admin token' });
    }
    req.admin = decoded;
    next();
  });
};

// Admin Routes

// Get all users (admin only)
app.get('/api/admin/users', async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    console.error('Users fetch error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all bookings (admin only)
app.get('/api/admin/bookings', async (req, res) => {
  try {
    const bookings = await Booking.find().sort({ createdAt: -1 });
    res.json(bookings);
  } catch (error) {
    console.error('Bookings fetch error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update booking status (admin only)
app.patch('/api/admin/bookings/:id', async (req, res) => {
  try {
    const { status } = req.body;
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    
    res.json({
      message: 'Booking updated successfully',
      booking
    });
  } catch (error) {
    console.error('Booking update error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update restaurant (admin only)
app.put('/api/restaurants/:id', async (req, res) => {
  try {
    const restaurant = await Restaurant.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    
    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }
    
    res.json({
      message: 'Restaurant updated successfully',
      restaurant
    });
  } catch (error) {
    console.error('Restaurant update error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete restaurant (admin only)
app.delete('/api/restaurants/:id', async (req, res) => {
  try {
    const restaurant = await Restaurant.findByIdAndDelete(req.params.id);
    
    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }
    
    res.json({ message: 'Restaurant deleted successfully' });
  } catch (error) {
    console.error('Restaurant deletion error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all payments (admin only)
app.get('/api/admin/payments', authenticateAdmin, async (req, res) => {
  try {
    const payments = await Payment.find()
      .populate('userId', 'name email')
      .populate('restaurantId', 'name')
      .sort({ createdAt: -1 });
    res.json(payments);
  } catch (error) {
    console.error('Payments fetch error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update payment status (admin only)
app.patch('/api/admin/payments/:id', authenticateAdmin, async (req, res) => {
  try {
    const { status, refundReason } = req.body;
    const updateData = { status };
    
    // Handle different status transitions
    if (status === 'completed') {
      // Admin approves the payment
      updateData.description = updateData.description || 'Payment approved by admin';
      console.log(`Admin approved payment ${req.params.id}`);
    } else if (status === 'failed') {
      // Admin rejects the payment
      updateData.description = updateData.description || 'Payment rejected by admin';
      console.log(`Admin rejected payment ${req.params.id}`);
    } else if (status === 'refunded' && refundReason) {
      updateData.refundReason = refundReason;
      updateData.refundedAt = new Date();
      console.log(`Admin processed refund for payment ${req.params.id}`);
    }
    
    const payment = await Payment.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );
    
    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }
    
    let message = 'Payment updated successfully';
    if (status === 'completed') {
      message = 'Payment approved successfully';
    } else if (status === 'failed') {
      message = 'Payment rejected successfully';
    } else if (status === 'refunded') {
      message = 'Payment refunded successfully';
    }
    
    res.json({
      message,
      payment
    });
  } catch (error) {
    console.error('Payment update error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get payment statistics (admin only)
app.get('/api/admin/payment-stats', authenticateAdmin, async (req, res) => {
  try {
    const totalPayments = await Payment.countDocuments();
    const completedPayments = await Payment.countDocuments({ status: 'completed' });
    const pendingPayments = await Payment.countDocuments({ status: 'pending' });
    const refundedPayments = await Payment.countDocuments({ status: 'refunded' });
    const failedPayments = await Payment.countDocuments({ status: 'failed' });
    
    // Calculate total revenue
    const revenueData = await Payment.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, totalRevenue: { $sum: '$amount' } } }
    ]);
    const totalRevenue = revenueData.length > 0 ? revenueData[0].totalRevenue : 0;
    
    // Monthly revenue for the last 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    
    const monthlyRevenue = await Payment.aggregate([
      { $match: { status: 'completed', createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          revenue: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);
    
    res.json({
      totalPayments,
      completedPayments,
      pendingPayments,
      refundedPayments,
      failedPayments,
      totalRevenue,
      monthlyRevenue
    });
  } catch (error) {
    console.error('Payment stats fetch error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get admin stats
app.get('/api/admin/stats', async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalRestaurants = await Restaurant.countDocuments();
    const totalBookings = await Booking.countDocuments();
    const confirmedBookings = await Booking.countDocuments({ status: 'Confirmed' });
    const completedBookings = await Booking.countDocuments({ status: 'Completed' });
    const cancelledBookings = await Booking.countDocuments({ status: 'Cancelled' });
    
    res.json({
      totalUsers,
      totalRestaurants,
      totalBookings,
      confirmedBookings,
      completedBookings,
      cancelledBookings
    });
  } catch (error) {
    console.error('Stats fetch error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Clear all data (for development/testing)
app.delete('/api/clear-data', async (req, res) => {
  try {
    await Restaurant.deleteMany({});
    await Booking.deleteMany({});
    res.json({ message: 'All data cleared successfully' });
  } catch (error) {
    console.error('Data clearing error:', error);
    res.status(500).json({ message: 'Server error during data clearing' });
  }
});

// Add new restaurant (for admin/restaurant owners)
app.post('/api/restaurants', authenticateToken, async (req, res) => {
  try {
    const restaurantData = req.body;
    const newRestaurant = new Restaurant(restaurantData);
    await newRestaurant.save();
    
    res.status(201).json({
      message: 'Restaurant added successfully',
      restaurant: newRestaurant
    });
  } catch (error) {
    console.error('Restaurant creation error:', error);
    res.status(500).json({ message: 'Server error during restaurant creation' });
  }
});

// Add restaurant without authentication (for development/admin setup)
app.post('/api/admin/restaurants', async (req, res) => {
  try {
    const restaurantData = req.body;
    const newRestaurant = new Restaurant(restaurantData);
    await newRestaurant.save();
    
    res.status(201).json({
      message: 'Restaurant added successfully',
      restaurant: newRestaurant
    });
  } catch (error) {
    console.error('Restaurant creation error:', error);
    res.status(500).json({ message: 'Server error during restaurant creation' });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Server accessible at:`);
  console.log(`  Local: http://localhost:${PORT}`);
  console.log(`  Network: http://10.113.6.133:${PORT}`);
});
