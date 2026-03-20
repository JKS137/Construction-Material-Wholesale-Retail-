const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Supplier = require('../models/Supplier');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

// ── GET /api/suppliers ─────────────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, verified } = req.query;

    const filter = {};
    if (verified !== undefined) filter.isVerified = verified === 'true';

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const total = await Supplier.countDocuments(filter);
    const suppliers = await Supplier.find(filter)
      .populate('user', 'name email phone company gstNumber')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    res.status(200).json({
      success: true,
      count: suppliers.length,
      total,
      totalPages: Math.ceil(total / limitNum),
      currentPage: pageNum,
      suppliers,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// ── GET /api/suppliers/:id ─────────────────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const supplier = await Supplier.findById(req.params.id)
      .populate('user', 'name email phone company gstNumber address')
      .populate('ratings.reviews.user', 'name');

    if (!supplier) {
      return res.status(404).json({ success: false, message: 'Supplier not found' });
    }

    res.status(200).json({ success: true, supplier });
  } catch (error) {
    console.error(error);
    if (error.name === 'CastError') {
      return res.status(404).json({ success: false, message: 'Supplier not found' });
    }
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// ── POST /api/suppliers/register ───────────────────────────────────────────
router.post(
  '/register',
  protect,
  [
    body('companyName').trim().notEmpty().withMessage('Company name is required'),
    body('description').optional().trim(),
    body('materials').optional().isArray().withMessage('Materials must be an array'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    try {
      const { companyName, description, materials } = req.body;

      // Check if supplier profile already exists for this user
      const existing = await Supplier.findOne({ user: req.user._id });
      if (existing) {
        return res
          .status(400)
          .json({ success: false, message: 'Supplier profile already exists for this user' });
      }

      const supplier = await Supplier.create({
        user: req.user._id,
        companyName,
        description,
        materials: materials || [],
      });

      // Update user role to wholesaler if not already admin
      if (req.user.role === 'customer' || req.user.role === 'retailer') {
        await User.findByIdAndUpdate(req.user._id, { role: 'wholesaler' });
      }

      await supplier.populate('user', 'name email phone company');

      res.status(201).json({
        success: true,
        message: 'Supplier profile created successfully',
        supplier,
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
  }
);

// ── PUT /api/suppliers/:id ─────────────────────────────────────────────────
router.put(
  '/:id',
  protect,
  [
    body('companyName').optional().trim().notEmpty().withMessage('Company name cannot be empty'),
    body('description').optional().trim(),
    body('materials').optional().isArray().withMessage('Materials must be an array'),
    body('isVerified').optional().isBoolean().withMessage('isVerified must be boolean'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    try {
      const supplier = await Supplier.findById(req.params.id);

      if (!supplier) {
        return res.status(404).json({ success: false, message: 'Supplier not found' });
      }

      // Only the supplier owner or admin can update
      if (
        req.user.role !== 'admin' &&
        supplier.user.toString() !== req.user._id.toString()
      ) {
        return res.status(403).json({ success: false, message: 'Not authorized' });
      }

      const { companyName, description, materials } = req.body;
      if (companyName) supplier.companyName = companyName;
      if (description !== undefined) supplier.description = description;
      if (materials) supplier.materials = materials;

      // Only admin can verify
      if (req.body.isVerified !== undefined && req.user.role === 'admin') {
        supplier.isVerified = req.body.isVerified;
      }

      await supplier.save();
      await supplier.populate('user', 'name email phone company');

      res.status(200).json({ success: true, message: 'Supplier updated', supplier });
    } catch (error) {
      console.error(error);
      if (error.name === 'CastError') {
        return res.status(404).json({ success: false, message: 'Supplier not found' });
      }
      res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
  }
);

// ── POST /api/suppliers/:id/review ─────────────────────────────────────────
router.post(
  '/:id/review',
  protect,
  [
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
    body('comment').optional().trim(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    try {
      const { rating, comment } = req.body;

      const supplier = await Supplier.findById(req.params.id);

      if (!supplier) {
        return res.status(404).json({ success: false, message: 'Supplier not found' });
      }

      // Prevent reviewing own profile
      if (supplier.user.toString() === req.user._id.toString()) {
        return res
          .status(400)
          .json({ success: false, message: 'You cannot review your own supplier profile' });
      }

      // Check if user already reviewed
      const alreadyReviewed = supplier.ratings.reviews.some(
        (r) => r.user.toString() === req.user._id.toString()
      );

      if (alreadyReviewed) {
        // Update existing review
        const reviewIndex = supplier.ratings.reviews.findIndex(
          (r) => r.user.toString() === req.user._id.toString()
        );
        supplier.ratings.reviews[reviewIndex].rating = rating;
        supplier.ratings.reviews[reviewIndex].comment = comment;
        supplier.ratings.reviews[reviewIndex].createdAt = new Date();
      } else {
        supplier.ratings.reviews.push({
          user: req.user._id,
          rating,
          comment,
          createdAt: new Date(),
        });
        supplier.ratings.count = supplier.ratings.reviews.length;
      }

      // Recalculate average
      const totalRating = supplier.ratings.reviews.reduce((sum, r) => sum + r.rating, 0);
      supplier.ratings.average =
        Math.round((totalRating / supplier.ratings.reviews.length) * 10) / 10;
      supplier.ratings.count = supplier.ratings.reviews.length;

      await supplier.save();
      await supplier.populate('ratings.reviews.user', 'name');

      res.status(200).json({
        success: true,
        message: alreadyReviewed ? 'Review updated' : 'Review added',
        ratings: supplier.ratings,
      });
    } catch (error) {
      console.error(error);
      if (error.name === 'CastError') {
        return res.status(404).json({ success: false, message: 'Supplier not found' });
      }
      res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
  }
);

// ── GET /api/suppliers/:id/bids ────────────────────────────────────────────
router.get('/:id/bids', protect, async (req, res) => {
  try {
    const supplier = await Supplier.findById(req.params.id)
      .populate('bids.order', 'orderNumber totalAmount orderStatus createdAt')
      .populate('user', 'name email');

    if (!supplier) {
      return res.status(404).json({ success: false, message: 'Supplier not found' });
    }

    // Only the supplier owner or admin can see bids
    if (
      req.user.role !== 'admin' &&
      supplier.user._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    res.status(200).json({ success: true, bids: supplier.bids });
  } catch (error) {
    console.error(error);
    if (error.name === 'CastError') {
      return res.status(404).json({ success: false, message: 'Supplier not found' });
    }
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

module.exports = router;
