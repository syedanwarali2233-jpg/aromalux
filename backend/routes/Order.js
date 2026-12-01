
const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const verifyAdmin = require('../middleware/auth');

// PUBLIC: Place a new order
router.post('/', async (req, res) => {
  try {
    const orderNumber = `ALX-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const order = await Order.create({
      ...req.body,
      orderNumber,
    });

    console.log('New order saved:', order.orderNumber);

    res.status(201).json({
      success: true,
      order,
    });
  } catch (error) {
    console.error('ORDER SAVE ERROR:', error);

    res.status(500).json({
      success: false,
      message: error.message || 'Unable to place order',
    });
  }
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
