
const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const verifyAdmin = require('../middleware/auth');

// Old public order creation is disabled.
// Orders must now go through verified Razorpay payment.
router.post('/', (req, res) => {
  res.status(410).json({
    success: false,
    message: 'Please use the secure payment checkout.',
  });
});

// ADMIN ONLY: Get all orders
router.get('/', verifyAdmin, async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });

    res.json({ success: true, orders });
  } catch (error) {
    console.error('FETCH ORDERS ERROR:', error);

    res.status(500).json({
      success: false,
      message: 'Unable to fetch orders',
    });
  }
});

// ADMIN ONLY: Update order status
router.patch('/:id/status', verifyAdmin, async (req, res) => {
  try {
    const { orderStatus } = req.body;

    const allowedStatuses = [
      'Placed',
      'Processing',
      'Shipped',
      'Delivered',
      'Cancelled',
    ];

    if (!allowedStatuses.includes(orderStatus)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order status',
      });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { orderStatus },
      { new: true, runValidators: true }
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    res.json({
      success: true,
      message: 'Order status updated successfully',
      order,
    });
  } catch (error) {
    console.error('UPDATE ORDER ERROR:', error);

    res.status(500).json({
      success: false,
      message: 'Unable to update order',
    });
  }
});

// ADMIN ONLY: Get single order
router.get('/:id', verifyAdmin, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    res.json({ success: true, order });
  } catch (error) {
    console.error('FETCH SINGLE ORDER ERROR:', error);

    res.status(500).json({
      success: false,
      message: 'Unable to fetch order',
    });
  }
});

module.exports = router;
