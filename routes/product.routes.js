const express = require('express')
const { verify } = require('../controllers/user.controller')
const { 
  addProduct, 
  getProducts, 
  getProductById,
  deleteProduct,    // ADD
  updateProduct     // ADD
} = require('../controllers/product.controller')

const router = express.Router()

router.post('/addProduct', verify, addProduct)
router.get("/products", getProducts);
router.get("/products/:id", getProductById);
router.delete("/products/:id", verify, deleteProduct);   // ADD THIS
router.put("/products/:id", verify, updateProduct);      // ADD THIS

module.exports = router