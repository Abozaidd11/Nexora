const express = require('express');
const router = express.Router();
const reviewController = require('../modules/reviews/controllers/reviewController');
const { authenticate } = require('../core/middleware/auth');

// POST /api/reviews — authenticated customers only
router.post('/', authenticate, reviewController.createReview);

// GET /api/reviews/product/:productId — public
router.get('/product/:productId', reviewController.getProductReviews);

module.exports = router;
