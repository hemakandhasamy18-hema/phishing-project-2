const express = require('express');
const { getDashboardStats, getAdminStats } = require('../controllers/dashboardController');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, getDashboardStats);
router.get('/admin', protect, adminOnly, getAdminStats);

module.exports = router;
