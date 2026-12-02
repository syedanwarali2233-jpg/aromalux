
const express = require('express');
const crypto = require('crypto');
const Razorpay = require('razorpay');
const Order = require('../models/Order');

const router = express.Router();

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// Trusted product catalogue: frontend prices are never trusted.
const PRODUCTS = {
  'aromalux-001': { name: 'Oud Royale', price: 1499 },
  'aromalux-002': { name: 'Velvet Rose', price: 999 },
  'aromalux-003': { name: 'Aqua Fresh', price: 799 },
};

const DELIVERY_THRESHOLD = 1200;
const STANDARD_DELIVERY_CHARGE = 99;

// CREATE RAZORPAY ORDER
router.post('/create-order', async (req, res) => {
  try {
    const { customer, address, items } = req.body;

    if (
      !customer?.fullName ||
      !customer?.mobile ||
      !customer?.email ||
      !address?.house ||
      !address?.street ||
      !address?.city ||
      !address?.state ||
      !address?.pin ||
      !Array.isArray(items) ||
      items.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide valid customer, address and item details.',
      });
    }

    if (!/^\d{10}$/.test(String(customer.mobile).replace(/\s+/g, ''))) {
      return res.status(400).json({
        success: false,
        message: 'Invalid mobile number.',
      });
    }

    if (!/^\d{6}$/.test(String(address.pin))) {
      return res.status(400).json({
        success: false,
        message: 'Invalid PIN code.',
      });
    }

    let subtotal = 0;
    const verifiedItems = [];

    for (const item of items) {
      const product = PRODUCTS[item.productId];
      const quantity = Number(item.quantity);

      if (
        !product ||
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > 10
      ) {
        return res.status(400).json({
          success: false,
          message: 'Invalid product or quantity.',
        });
      }

      subtotal += product.price * quantity;

      verifiedItems.push({
        productId: item.productId,
        name: product.name,
        price: product.price,
        quantity,
        image: typeof item.image === 'string' ? item.image : '',
      });
    }

    const deliveryCharge =
      subtotal >= DELIVERY_THRESHOLD ? 0 : STANDARD_DELIVERY_CHARGE;

    const totalAmount = subtotal + deliveryCharge;
    const amountInPaise = Math.round(totalAmount * 100);

    if (amountInPaise < 100) {
      return res.status(400).json({
        success: false,
        message: 'Payment amount must be at least ₹1.',
      });
    }

    const orderNumber = `ALX-${Date.now()}-${Math.floor(
      1000 + Math.random() * 9000
    )}`;

    // Create Razorpay order.
    const razorpayOrder = await razorpay.orders.create({
      amount: amountInPaise,
      currency: 'INR',
      receipt: orderNumber,
    });

    // Save pending order in MongoDB.
    const order = await Order.create({
      orderNumber,
      razorpayOrderId: razorpayOrder.id,
      customer: {
        fullName: String(customer.fullName).trim(),
        mobile: String(customer.mobile).trim(),
        email: String(customer.email).trim(),
      },
      address: {
        house: String(address.house).trim(),
        street: String(address.street).trim(),
        landmark: String(address.landmark || '').trim(),
        city: String(address.city).trim(),
        state: String(address.state).trim(),
        pin: String(address.pin).trim(),
        instructions: String(address.instructions || '').trim(),
      },
      items: verifiedItems,
      subtotal,
      deliveryCharge,
      totalAmount,
      paymentStatus: 'Pending',
      orderStatus: 'Pending',
    });

    res.status(201).json({
      success: true,
      key: process.env.RAZORPAY_KEY_ID,
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      orderNumber: order.orderNumber,
    });
  } catch (error) {
    console.error('CREATE PAYMENT ORDER ERROR:', error);

    res.status(500).json({
      success: false,
      message: 'Unable to create payment order. Please try again.',
    });
  }
});

// VERIFY RAZORPAY PAYMENT
router.post('/verify-payment', async (req, res) => {
  try {
    const {
      razorpay_payment_id,
      razorpay_order_id,
      razorpay_signature,
    } = req.body;

    if (
      !razorpay_payment_id ||
      !razorpay_order_id ||
      !razorpay_signature
    ) {
      return res.status(400).json({
        success: false,
        message: 'Payment verification details are missing.',
      });
    }

    const order = await Order.findOne({
      razorpayOrderId: razorpay_order_id,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      });
    }

    // Prevent duplicate verification.
    if (order.paymentStatus === 'Paid') {
      if (order.razorpayPaymentId !== razorpay_payment_id) {
        return res.status(409).json({
          success: false,
          message: 'This order has already been paid.',
        });
      }

      return res.json({
        success: true,
        message: 'Payment already verified.',
        orderNumber: order.orderNumber,
      });
    }

    // Generate expected HMAC signature.
    const body = `${razorpay_order_id}|${razorpay_payment_id}`;

    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest('hex');

    const expectedBuffer = Buffer.from(expectedSignature, 'hex');
    const receivedBuffer = Buffer.from(razorpay_signature, 'hex');

    if (
      expectedBuffer.length !== receivedBuffer.length ||
      !crypto.timingSafeEqual(expectedBuffer, receivedBuffer)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid payment signature.',
      });
    }

    // Confirm payment details directly with Razorpay.
    const payment = await razorpay.payments.fetch(razorpay_payment_id);

    if (
      payment.order_id !== razorpay_order_id ||
      payment.amount !== Math.round(order.totalAmount * 100) ||
      payment.currency !== 'INR' ||
      payment.status !== 'captured'
    ) {
      return res.status(400).json({
        success: false,
        message: 'Payment is not captured or payment details do not match.',
      });
    }

    order.razorpayPaymentId = razorpay_payment_id;
    order.paymentStatus = 'Paid';
    order.orderStatus = 'Placed';

    await order.save();

    res.json({
      success: true,
      message: 'Payment verified successfully.',
      orderNumber: order.orderNumber,
      order,
    });
  } catch (error) {
    console.error('VERIFY PAYMENT ERROR:', error);

    res.status(500).json({
      success: false,
      message: 'Payment verification failed. Please contact support.',
    });
  }
});

module.exports = router;
