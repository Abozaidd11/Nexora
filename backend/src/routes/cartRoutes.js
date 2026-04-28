/**
 * @fileoverview Cart Routes
 * @module routes/cartRoutes
 */

const express = require('express');
const router = express.Router();
const cartController = require('../modules/cart/controllers/cartController');
const { authenticate } = require('../core/middleware/auth');
const { requirePermission } = require('../core/middleware/rbac');

// All cart routes require authentication and cart:manage permission
router.use(authenticate);
router.use(requirePermission('cart:manage'));

router.get('/', cartController.getCart);
router.post('/items', cartController.addItem);
router.put('/items/:productId', cartController.updateItemQuantity);
router.delete('/items/:productId', cartController.removeItem);
router.delete('/', cartController.clearCart);

module.exports = router;
