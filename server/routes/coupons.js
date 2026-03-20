const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Coupon = require('../models/Coupon');
const { protect, authorize } = require('../middleware/auth');

// ── POST /api/coupons ──────────────────────────────────────────────────────
router.post(
  '/',
  protect,
  authorize('admin'),
  [
    body('code').trim().notEmpty().withMessage('Coupon code is required'),
    body('discountType')
      .isIn(['percentage', 'fixed'])
      .withMessage('Discount type must be percentage or fixed'),
    body('discountValue').isFloat({ min: 0 }).withMessage('Discount value must be a positive number'),
    body('validFrom').isISO8601().withMessage('Invalid validFrom date'),
    body('validUntil').isISO8601().withMessage('Invalid validUntil date'),
    body('minOrderAmount').optional().isFloat({ min: 0 }),
    body('maxDiscount').optional().isFloat({ min: 0 }),
    body('usageLimit').optional().isInt({ min: 1 }),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    try {
      const {
        code, description, discountType, discountValue,
        minOrderAmount, maxDiscount, validFrom, validUntil, usageLimit,
      } = req.body;

      const existing = await Coupon.findOne({ code: code.toUpperCase() });
      if (existing) {
        return res.status(400).json({ success: false, message: 'Coupon code already exists' });
      }

      if (new Date(validUntil) <= new Date(validFrom)) {
        return res.status(400).json({
          success: false,
          message: 'validUntil must be after validFrom',
        });
      }

      const coupon = await Coupon.create({
        code: code.toUpperCase(),
        description,
        discountType,
        discountValue,
        minOrderAmount: minOrderAmount || 0,
        maxDiscount,
        validFrom: new Date(validFrom),
        validUntil: new Date(validUntil),
        usageLimit,
      });

      res.status(201).json({ success: true, message: 'Coupon created successfully', coupon });
    } catch (error) {
      console.error(error);
      res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
  }
);

// ── GET /api/coupons ───────────────────────────────────────────────────────
router.get('/', protect, authorize('admin'), async (req, res) => {
  try {
    const { page = 1, limit = 20, active } = req.query;

    const filter = {};
    if (active !== undefined) filter.isActive = active === 'true';

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const total = await Coupon.countDocuments(filter);
    const coupons = await Coupon.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    res.status(200).json({
      success: true,
      count: coupons.length,
      total,
      totalPages: Math.ceil(total / limitNum),
      currentPage: pageNum,
      coupons,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// ── POST /api/coupons/apply ────────────────────────────────────────────────
router.post(
  '/apply',
  protect,
  [
    body('code').trim().notEmpty().withMessage('Coupon code is required'),
    body('orderAmount').isFloat({ min: 0 }).withMessage('Order amount is required'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    try {
      const { code, orderAmount } = req.body;

      const coupon = await Coupon.findOne({
        code: code.toUpperCase(),
        isActive: true,
        validFrom: { $lte: new Date() },
        validUntil: { $gte: new Date() },
      });

      if (!coupon) {
        return res.status(400).json({ success: false, message: 'Invalid or expired coupon code' });
      }

      if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
        return res.status(400).json({ success: false, message: 'Coupon usage limit has been reached' });
      }

      if (Number(orderAmount) < coupon.minOrderAmount) {
        return res.status(400).json({
          success: false,
          message: `Minimum order amount for this coupon is ₹${coupon.minOrderAmount}`,
        });
      }

      let discount = 0;
      if (coupon.discountType === 'percentage') {
        discount = (Number(orderAmount) * coupon.discountValue) / 100;
        if (coupon.maxDiscount) {
          discount = Math.min(discount, coupon.maxDiscount);
        }
      } else {
        discount = Math.min(coupon.discountValue, Number(orderAmount));
      }

      discount = Math.round(discount * 100) / 100;

      res.status(200).json({
        success: true,
        message: 'Coupon applied successfully',
        coupon: {
          code: coupon.code,
          description: coupon.description,
          discountType: coupon.discountType,
          discountValue: coupon.discountValue,
          discount,
          finalAmount: Math.round((Number(orderAmount) - discount) * 100) / 100,
        },
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
  }
);

// ── PUT /api/coupons/:id ───────────────────────────────────────────────────
router.put(
  '/:id',
  protect,
  authorize('admin'),
  [
    body('discountType').optional().isIn(['percentage', 'fixed']),
    body('discountValue').optional().isFloat({ min: 0 }),
    body('validFrom').optional().isISO8601(),
    body('validUntil').optional().isISO8601(),
    body('isActive').optional().isBoolean(),
    body('usageLimit').optional().isInt({ min: 1 }),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    try {
      const coupon = await Coupon.findByIdAndUpdate(
        req.params.id,
        { ...req.body },
        { new: true, runValidators: true }
      );

      if (!coupon) {
        return res.status(404).json({ success: false, message: 'Coupon not found' });
      }

      res.status(200).json({ success: true, message: 'Coupon updated', coupon });
    } catch (error) {
      console.error(error);
      if (error.name === 'CastError') {
        return res.status(404).json({ success: false, message: 'Coupon not found' });
      }
      res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
  }
);

// ── DELETE /api/coupons/:id ────────────────────────────────────────────────
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const coupon = await Coupon.findByIdAndDelete(req.params.id);

    if (!coupon) {
      return res.status(404).json({ success: false, message: 'Coupon not found' });
    }

    res.status(200).json({ success: true, message: 'Coupon deleted successfully' });
  } catch (error) {
    console.error(error);
    if (error.name === 'CastError') {
      return res.status(404).json({ success: false, message: 'Coupon not found' });
    }
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

module.exports = router;
