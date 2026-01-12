const OrderModel = require("../models/order.model");

const createOrder = async (req, res) => {
  try {
    console.log('🔔 CREATE ORDER REQUEST ===================');
    console.log('User ID:', req.userId);
    console.log('Request body:', JSON.stringify(req.body, null, 2));
    
    // Validate required fields
    if (!req.userId) {
      console.log('❌ No userId found');
      return res.status(401).json({
        status: false,
        message: "User not authenticated"
      });
    }
    
    if (!req.body.cart || !Array.isArray(req.body.cart) || req.body.cart.length === 0) {
      console.log('❌ Empty cart');
      return res.status(400).json({
        status: false,
        message: "Cart is empty"
      });
    }
    
    if (!req.body.fullname || !req.body.email || !req.body.total) {
      console.log('❌ Missing required fields');
      return res.status(400).json({
        status: false,
        message: "Missing required fields: fullname, email, or total"
      });
    }

    console.log('✅ All validation passed, creating order...');

    const orderData = {
      userId: req.userId,
      fullname: req.body.fullname,
      email: req.body.email,
      cart: req.body.cart.map(item => ({
        productId: item.productId || item._id,
        productName: item.productName,
        productPrice: item.productPrice,
        qty: item.qty,
        productImage: item.productImage
      })),
      total: parseFloat(req.body.total),
      subtotal: req.body.subtotal ? parseFloat(req.body.subtotal) : parseFloat(req.body.total),
      tax: req.body.tax ? parseFloat(req.body.tax) : 0,
      shipping: req.body.shipping ? parseFloat(req.body.shipping) : 0,
      shippingAddress: req.body.shippingAddress || "To be confirmed",
      paymentMethod: req.body.paymentMethod || "Direct Bank Transfer",
      status: 'pending'
    };

    console.log('📦 Order data to save:', orderData);

    const order = await OrderModel.create(orderData);

    console.log('✅ ORDER CREATED SUCCESSFULLY:', order._id);
    console.log('========================================');

    res.json({
      status: true,
      message: "Order placed successfully",
      orderId: order._id,
      order: {
        id: order._id,
        total: order.total,
        status: order.status,
        createdAt: order.createdAt
      }
    });

  } catch (error) {
    console.error('❌ ORDER CREATION ERROR:', error);
    console.error('Error stack:', error.stack);
    
    // Handle specific MongoDB errors
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        status: false,
        message: "Validation error: " + error.message
      });
    }
    
    if (error.code === 11000) {
      return res.status(400).json({
        status: false,
        message: "Duplicate order detected"
      });
    }

    res.status(500).json({
      status: false,
      message: "Order failed: " + error.message,
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

const getOrders = async (req, res) => {
  try {
    console.log('📋 GET ORDERS for user:', req.userId);
    
    let orders;
    if (req.userId) {
      // Get orders for specific user
      orders = await OrderModel.find({ userId: req.userId }).sort({ createdAt: -1 });
    } else {
      // Admin: get all orders (check if user is admin first)
      orders = await OrderModel.find().sort({ createdAt: -1 });
    }
    
    console.log(`✅ Found ${orders.length} orders`);
    
    res.json(orders);
  } catch (error) {
    console.error('❌ Error fetching orders:', error);
    res.status(500).json({
      status: false,
      message: "Failed to fetch orders"
    });
  }
};

module.exports = { createOrder, getOrders };