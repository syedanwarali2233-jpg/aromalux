const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true
    },

    customer: {
      fullName: { type: String, required: true },
      mobile: { type: String, required: true },
      email: { type: String, required: true }
    },

    address: {
      house: { type: String, required: true },
      street: { type: String, required: true },
      landmark: { type: String },
      city: { type: String, required: true },
      state: { type: String, required: true },
      pin: { type: String, required: true },
      instructions: { type: String }
    },

    items: [
      {
        productId: { type: String, required: true },
        name: { type: String, required: true },
        price: { type: Number, required: true },
        quantity: { type: Number, required: true },
        image: { type: String }
      }
    ],

    subtotal: { type: Number, required: true },
    deliveryCharge: { type: Number, required: true },
    totalAmount: { type: Number, required: true },

    paymentStatus: {
      type: String,
      default: 'Pending'
    },

    orderStatus: {
      type: String,
      default: 'Placed'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);