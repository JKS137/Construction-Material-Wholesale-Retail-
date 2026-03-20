const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { protect } = require('../middleware/auth');

// Helper: compute cart totals
const computeCartTotals = (items) => {
  let subtotal = 0;
  const enriched = items.map((item) => {
    const product = item.product;
    const price =
      item.priceType === 'wholesale' ? product.wholesalePrice : product.retailPrice;
    const itemTotal = price * item.quantity;
    subtotal += itemTotal;
    return {
      product,
      quantity: item.quantity,
      priceType: item.priceType,
      price,
      itemTotal,
    };
  });
  const tax = Math.round(subtotal * 0.18 * 100) / 100;
  const grandTotal = Math.round((subtotal + tax) * 100) / 100;
  return { items: enriched, subtotal, tax, grandTotal };
};

// ── GET /api/cart ──────────────────────────────────────────────────────────
router.get('/', protect, async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate({
      path: 'items.product',
      select: 'name images retailPrice wholesalePrice unit stock isActive category',
    });

    if (!cart || cart.items.length === 0) {
      return res.status(200).json({
        success: true,
        cart: { items: [], subtotal: 0, tax: 0, grandTotal: 0 },
      });
    }

    // Filter out inactive products
    const activeItems = cart.items.filter(
      (item) => item.product && item.product.isActive
    );

    const totals = computeCartTotals(activeItems);

    res.status(200).json({ success: true, cart: totals });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// ── POST /api/cart/add ─────────────────────────────────────────────────────
router.post(
  '/add',
  protect,
  [
    body('productId').notEmpty().withMessage('Product ID is required'),
    body('quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
    body('priceType')
      .optional()
      .isIn(['wholesale', 'retail'])
      .withMessage('Invalid price type'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    try {
      const { productId, quantity, priceType = 'retail' } = req.body;

      const product = await Product.findById(productId);
      if (!product || !product.isActive) {
        return res.status(404).json({ success: false, message: 'Product not found' });
      }

      if (product.stock < quantity) {
        return res.status(400).json({
          success: false,
          message: `Only ${product.stock} units available`,
        });
      }

      // Validate wholesale: check minimum quantity
      if (priceType === 'wholesale' && quantity < product.minWholesaleQty) {
        return res.status(400).json({
          success: false,
          message: `Minimum wholesale quantity is ${product.minWholesaleQty}`,
        });
      }

      let cart = await Cart.findOne({ user: req.user._id });

      if (!cart) {
        cart = await Cart.create({
          user: req.user._id,
          items: [{ product: productId, quantity, priceType }],
        });
      } else {
        const existingItemIndex = cart.items.findIndex(
          (item) => item.product.toString() === productId
        );

        if (existingItemIndex > -1) {
          cart.items[existingItemIndex].quantity += quantity;
          cart.items[existingItemIndex].priceType = priceType;
        } else {
          cart.items.push({ product: productId, quantity, priceType });
        }

        await cart.save();
      }

      await cart.populate({
        path: 'items.product',
        select: 'name images retailPrice wholesalePrice unit stock isActive category',
      });

      const activeItems = cart.items.filter(
        (item) => item.product && item.product.isActive
      );
      const totals = computeCartTotals(activeItems);

      res.status(200).json({
        success: true,
        message: 'Item added to cart',
        cart: totals,
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
  }
);

// ── PUT /api/cart/update ───────────────────────────────────────────────────
router.put(
  '/update',
  protect,
  [
    body('productId').notEmpty().withMessage('Product ID is required'),
    body('quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
    body('priceType')
      .optional()
      .isIn(['wholesale', 'retail'])
      .withMessage('Invalid price type'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    try {
      const { productId, quantity, priceType } = req.body;

      const product = await Product.findById(productId);
      if (!product || !product.isActive) {
        return res.status(404).json({ success: false, message: 'Product not found' });
      }

      if (product.stock < quantity) {
        return res.status(400).json({
          success: false,
          message: `Only ${product.stock} units available`,
        });
      }

      const cart = await Cart.findOne({ user: req.user._id });

      if (!cart) {
        return res.status(404).json({ success: false, message: 'Cart not found' });
      }

      const itemIndex = cart.items.findIndex(
        (item) => item.product.toString() === productId
      );

      if (itemIndex === -1) {
        return res.status(404).json({ success: false, message: 'Item not found in cart' });
      }

      cart.items[itemIndex].quantity = quantity;
      if (priceType) cart.items[itemIndex].priceType = priceType;

      await cart.save();

      await cart.populate({
        path: 'items.product',
        select: 'name images retailPrice wholesalePrice unit stock isActive category',
      });

      const activeItems = cart.items.filter(
        (item) => item.product && item.product.isActive
      );
      const totals = computeCartTotals(activeItems);

      res.status(200).json({ success: true, message: 'Cart updated', cart: totals });
    } catch (error) {
      console.error(error);
      res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
  }
);

// ── DELETE /api/cart/remove/:productId ────────────────────────────────────
router.delete('/remove/:productId', protect, async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      return res.status(404).json({ success: false, message: 'Cart not found' });
    }

    const itemIndex = cart.items.findIndex(
      (item) => item.product.toString() === req.params.productId
    );

    if (itemIndex === -1) {
      return res.status(404).json({ success: false, message: 'Item not found in cart' });
    }

    cart.items.splice(itemIndex, 1);
    await cart.save();

    await cart.populate({
      path: 'items.product',
      select: 'name images retailPrice wholesalePrice unit stock isActive category',
    });

    const activeItems = cart.items.filter(
      (item) => item.product && item.product.isActive
    );
    const totals = computeCartTotals(activeItems);

    res.status(200).json({ success: true, message: 'Item removed from cart', cart: totals });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// ── DELETE /api/cart/clear ─────────────────────────────────────────────────
router.delete('/clear', protect, async (req, res) => {
  try {
    await Cart.findOneAndUpdate(
      { user: req.user._id },
      { items: [] },
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: 'Cart cleared',
      cart: { items: [], subtotal: 0, tax: 0, grandTotal: 0 },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

module.exports = router;
