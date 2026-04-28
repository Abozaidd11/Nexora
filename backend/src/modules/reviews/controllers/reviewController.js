const Review = require('../models/Review');
const Order = require('../../orders/models/Order');
const asyncHandler = require('../../../core/middleware/asyncHandler');
const { sendSuccess, sendError } = require('../../../core/utils/response');

/**
 * POST /api/reviews
 * Create or update a review. User must have a DELIVERED order containing the product.
 */
exports.createReview = asyncHandler(async (req, res) => {
  const { productId, rating, comment } = req.body;
  const userId = req.user.userId || req.user._id || req.user.id;

  if (!productId) return sendError(res, 'productId is required', 400);
  if (!rating || rating < 1 || rating > 5) return sendError(res, 'rating must be between 1 and 5', 400);

  // Check user has a DELIVERED order containing this product
  const deliveredOrder = await Order.findOne({
    user: userId,
    status: 'DELIVERED',
    'items.productId': productId,
  });

  if (!deliveredOrder) {
    return sendError(res, 'You can only review products from delivered orders', 403);
  }

  // Upsert: one review per user per product
  const review = await Review.findOneAndUpdate(
    { user: userId, product: productId },
    {
      user: userId,
      product: productId,
      order: deliveredOrder._id,
      rating: Number(rating),
      comment: comment?.trim() || '',
    },
    { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
  );

  // Trigger rating recompute (post-save hook runs on create, not findOneAndUpdate)
  // Manually recompute for upsert case
  const { updateProductRatingManual } = require('../utils/ratingHelper');
  await updateProductRatingManual(productId);

  return sendSuccess(res, { review }, 'Review submitted successfully', 201);
});

/**
 * GET /api/reviews/product/:productId
 * Public — get all reviews for a product.
 */
exports.getProductReviews = asyncHandler(async (req, res) => {
  const { productId } = req.params;

  const reviews = await Review.find({ product: productId })
    .populate('user', 'name')
    .sort({ createdAt: -1 });

  return sendSuccess(res, { reviews, count: reviews.length });
});

/**
 * GET /api/admin/reviews
 * Admin — get all reviews with user email + product name.
 */
exports.getAdminReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find()
    .populate('user', 'name email')
    .populate('product', 'name')
    .sort({ createdAt: -1 });

  return sendSuccess(res, { reviews, count: reviews.length });
});
