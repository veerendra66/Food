const express = require('express');
const { placeOrder, getOrders, updateOrderStatus, deleteOrder } = require('../controller/orderController');
const router = express.Router();

router.post('/', placeOrder);
router.get('/', getOrders);
router.put('/:id', updateOrderStatus);
router.delete('/:id', deleteOrder);

module.exports = router;
