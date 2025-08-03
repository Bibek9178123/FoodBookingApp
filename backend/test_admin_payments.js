const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/foodbooking', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

const Admin = require('./models/Admin');
const Payment = require('./models/Payment');

async function testAdminPaymentsAPI() {
  try {
    // Find an admin user
    const admin = await Admin.findOne();
    if (!admin) {
      console.log('No admin found in database');
      return;
    }
    
    console.log('Admin found:', admin.email);
    
    // Generate admin token
    const token = jwt.sign(
      { id: admin._id, email: admin.email, role: 'admin' },
      process.env.JWT_SECRET || 'fallback-secret',
      { expiresIn: '24h' }
    );
    
    console.log('Token generated successfully');
    
    // Fetch payments like the API does
    const payments = await Payment.find()
      .populate('booking')
      .populate('restaurant')
      .sort({ createdAt: -1 });
    
    console.log('Payments from API perspective:');
    payments.forEach(payment => {
      console.log(`- ID: ${payment._id}, Status: ${payment.status}, Amount: ${payment.amount}`);
    });
    
    console.log(`Total payments: ${payments.length}`);
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    mongoose.disconnect();
  }
}

testAdminPaymentsAPI();
