const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: true,
      index: true
    },
    fullname: {
      type: String,
      required: true
    },
    email: {
      type: String,
      required: true
    },
    cart: [
      {
        productId: String,
        productName: String,
        productPrice: Number,
        qty: Number,
        productImage: String
      }
    ],
    subtotal: {
      type: Number,
      required: true,
      default: 0
    },
    tax: {
      type: Number,
      default: 0
    },
    shipping: {
      type: Number,
      default: 0
    },
    total: {
      type: Number,
      required: true
    },
    shippingAddress: {
      type: String,
      default: "To be confirmed"
    },
    paymentMethod: {
      type: String,
      default: "Direct Bank Transfer"
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'],
      default: "pending"
    },
    notes: {
      type: String,
      default: ""
    }
  },
  { timestamps: true }
);

// Create indexes for better performance
orderSchema.index({ userId: 1, createdAt: -1 });
orderSchema.index({ status: 1 });
orderSchema.index({ email: 1 });

module.exports = mongoose.model("Order", orderSchema);