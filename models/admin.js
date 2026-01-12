const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
  userId: String,
  fullname: String,
  email: String,
  cart: Array,
  total: Number,
  status: {
    type: String,
    default: "Pending"
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("Order", orderSchema);
