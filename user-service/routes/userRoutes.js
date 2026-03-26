const express = require('express');
const { loginCustomer, loginOwner, clearTable, getOccupiedTables } = require('../controller/userController');
const router = express.Router();

router.post('/customer-login', loginCustomer);
router.post('/owner-login', loginOwner);
router.post('/clear-table', clearTable);
router.get('/occupied-tables', getOccupiedTables);

module.exports = router;
