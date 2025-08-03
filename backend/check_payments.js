const mongoose = require('mongoose');
const MONGODB_URI = 'mongodb://localhost:27017/foodbookingapp';

mongoose.connect(MONGODB_URI).then(async () => {
  console.log('Connected to MongoDB');
  
  const paymentSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    bookingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true },
    restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
    restaurantName: { type: String, required: true },
    transactionId: { type: String, required: true, unique: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: 'USD' },
    paymentMethod: { type: String, enum: ['credit_card', 'debit_card', 'paypal', 'bank_transfer', 'cash', 'digital_wallet'], required: true },
    status: { type: String, enum: ['pending', 'completed', 'failed', 'cancelled', 'refunded'], default: 'completed' },
    description: { type: String },
    refundReason: { type: String },
    refundedAt: { type: Date },
    createdAt: { type: Date, default: Date.now }
  });
  
  const Payment = mongoose.model('Payment', paymentSchema);
  
  const allPayments = await Payment.find({});
  console.log('All payments in database:');
  allPayments.forEach(payment => {
    console.log('- ID:', payment._id);
    console.log('  Status:', payment.status);
    console.log('  Amount:', payment.amount);
    console.log('  Transaction ID:', payment.transactionId);
    console.log('  Restaurant:', payment.restaurantName);
    console.log('  Created:', payment.createdAt);
    console.log('  Description:', payment.description);
    console.log('---');
  });
  
  console.log('\nPayments by status:');
  const statusCounts = await Payment.aggregate([
    { $group: { _id: '$status', count: { $sum: 1 } } }
  ]);
  statusCounts.forEach(status => {
    console.log('-', status._id + ':', status.count);
  });
  
  process.exit(0);
}).catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
