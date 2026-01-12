const express = require("express");
const { createOrder, getOrders } = require("../controllers/order.controller");
const { verify } = require("../controllers/user.controller");

const router = express.Router();

router.post("/order", verify, createOrder);
router.get("/orders", verify, getOrders);

module.exports = router;
