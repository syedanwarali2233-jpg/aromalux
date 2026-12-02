
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const orderRoutes = require('./routes/Order');
const adminAuthRoutes = require('./routes/AdminAuth');
const paymentRoutes = require('./routes/Payment');

const app = express();

app.use(cors());
app.use(express.json());

// Admin authentication
app.use('/api/admin', adminAuthRoutes);

// Admin orders
app.use('/api/orders', orderRoutes);

// Razorpay payment routes
app.use('/api/payment', paymentRoutes);

app.get('/', (req, res) => {
  res.send('AromaLux Backend is Running!');
});

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB Connected Successfully'))
  .catch((err) =>
    console.log('MongoDB Connection Error:', err.message)
  );

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`AromaLux Server running on port ${PORT}`);
});
