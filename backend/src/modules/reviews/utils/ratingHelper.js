const Review = require('../models/Review');
const mongoose = require('mongoose');

/**
 * Manually recompute and save rating average/count on a product.
 * Used when findOneAndUpdate bypasses mongoose save hooks.
 */
async function updateProductRatingManual(productId) {
  const Product = mongoose.model('Product');
  const stats = await Review.aggregate([
    { $match: { product: new mongoose.Types.ObjectId(productId) } },
    { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  const avg = stats[0]?.avg ?? 0;
  const count = stats[0]?.count ?? 0;
  await Product.findByIdAndUpdate(productId, {
    'rating.average': parseFloat(avg.toFixed(1)),
    'rating.count': count,
  });
}

module.exports = { updateProductRatingManual };
