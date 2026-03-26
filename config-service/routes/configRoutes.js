const express = require('express');
const { getConfig, updateConfig } = require('../controller/configController');
const router = express.Router();

router.get('/', getConfig);
router.post('/', updateConfig);

module.exports = router;
