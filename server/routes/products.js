const express = require('express');
const router = express.Router();
const { body, query, validationResult } = require('express-validator');
const Product = require('../models/Product');
const { protect, authorize } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');

// Multer setup for product images
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/products/');
  },
  filename: (req, file, cb) => {
    cb(null, `product-${Date.now()}${path.extname(file.originalname)}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|webp/;
  const ext = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mime = allowedTypes.test(file.mimetype);
  if (ext && mime) {
    cb(null, true);
  } else {
    cb(new Error('Only image files (jpeg, jpg, png, webp) are allowed'), false);
  }
};

const upload = multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } });

// ── GET /api/products ──────────────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const {
      category,
      search,
      minPrice,
      maxPrice,
      sort,
      page = 1,
      limit = 12,
      supplier,
    } = req.query;

    const filter = { isActive: true };

    if (category) filter.category = category;
    if (supplier) filter.supplier = supplier;

    if (minPrice || maxPrice) {
      filter.retailPrice = {};
      if (minPrice) filter.retailPrice.$gte = Number(minPrice);
      if (maxPrice) filter.retailPrice.$lte = Number(maxPrice);
    }

    let queryObj;

    if (search) {
      // Try text search first
      queryObj = Product.find(
        { ...filter, $text: { $search: search } },
        { score: { $meta: 'textScore' } }
      );
    } else {
      queryObj = Product.find(filter);
    }

    // Sorting
    if (search && !sort) {
      queryObj = queryObj.sort({ score: { $meta: 'textScore' } });
    } else {
      const sortMap = {
        newest: { createdAt: -1 },
        oldest: { createdAt: 1 },
        price_asc: { retailPrice: 1 },
        price_desc: { retailPrice: -1 },
        name_asc: { name: 1 },
        name_desc: { name: -1 },
      };
      queryObj = queryObj.sort(sortMap[sort] || { createdAt: -1 });
    }

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const total = search
      ? await Product.countDocuments({ ...filter, $text: { $search: search } })
      : await Product.countDocuments(filter);

    const products = await queryObj
      .populate('supplier', 'name company')
      .skip(skip)
      .limit(limitNum);

    res.status(200).json({
      success: true,
      count: products.length,
      total,
      totalPages: Math.ceil(total / limitNum),
      currentPage: pageNum,
      products,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// ── GET /api/products/low-stock ────────────────────────────────────────────
router.get(
  '/low-stock',
  protect,
  authorize('admin', 'wholesaler'),
  async (req, res) => {
    try {
      const products = await Product.find({
        $expr: { $lte: ['$stock', '$lowStockThreshold'] },
        isActive: true,
      })
        .populate('supplier', 'name company')
        .sort({ stock: 1 });

      res.status(200).json({ success: true, count: products.length, products });
    } catch (error) {
      console.error(error);
      res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
  }
);

// ── GET /api/products/:id ──────────────────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate(
      'supplier',
      'name company phone email'
    );

    if (!product || !product.isActive) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    res.status(200).json({ success: true, product });
  } catch (error) {
    console.error(error);
    if (error.name === 'CastError') {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// ── POST /api/products ─────────────────────────────────────────────────────
router.post(
  '/',
  protect,
  authorize('admin', 'wholesaler'),
  upload.array('images', 5),
  [
    body('name').trim().notEmpty().withMessage('Product name is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('category')
      .isIn(['cement', 'bricks', 'steel', 'wood', 'tiles', 'sand', 'gravel', 'paint', 'plumbing', 'electrical', 'hardware', 'other'])
      .withMessage('Invalid category'),
    body('sku').trim().notEmpty().withMessage('SKU is required'),
    body('basePrice').isFloat({ min: 0 }).withMessage('Base price must be a positive number'),
    body('wholesalePrice').isFloat({ min: 0 }).withMessage('Wholesale price must be a positive number'),
    body('retailPrice').isFloat({ min: 0 }).withMessage('Retail price must be a positive number'),
    body('unit')
      .isIn(['kg', 'ton', 'piece', 'bag', 'sqft', 'meter', 'liter', 'bundle'])
      .withMessage('Invalid unit'),
    body('stock').isInt({ min: 0 }).withMessage('Stock must be a non-negative integer'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    try {
      const {
        name, description, category, sku, basePrice, wholesalePrice,
        retailPrice, unit, minWholesaleQty, stock, lowStockThreshold,
        specifications,
      } = req.body;

      const existingSku = await Product.findOne({ sku: sku.toUpperCase() });
      if (existingSku) {
        return res.status(400).json({ success: false, message: 'SKU already exists' });
      }

      const images = req.files ? req.files.map((f) => `/uploads/products/${f.filename}`) : [];

      let parsedSpecs;
      if (specifications) {
        try {
          parsedSpecs = typeof specifications === 'string' ? JSON.parse(specifications) : specifications;
        } catch {
          parsedSpecs = undefined;
        }
      }

      const product = await Product.create({
        name,
        description,
        category,
        sku: sku.toUpperCase(),
        images,
        supplier: req.user._id,
        basePrice: Number(basePrice),
        wholesalePrice: Number(wholesalePrice),
        retailPrice: Number(retailPrice),
        unit,
        minWholesaleQty: minWholesaleQty ? Number(minWholesaleQty) : 1,
        stock: Number(stock),
        lowStockThreshold: lowStockThreshold ? Number(lowStockThreshold) : 10,
        specifications: parsedSpecs,
      });

      res.status(201).json({ success: true, message: 'Product created successfully', product });
    } catch (error) {
      console.error(error);
      res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
  }
);

// ── PUT /api/products/:id ──────────────────────────────────────────────────
router.put(
  '/:id',
  protect,
  authorize('admin', 'wholesaler'),
  upload.array('images', 5),
  [
    body('name').optional().trim().notEmpty().withMessage('Product name cannot be empty'),
    body('basePrice').optional().isFloat({ min: 0 }).withMessage('Base price must be a positive number'),
    body('wholesalePrice').optional().isFloat({ min: 0 }).withMessage('Wholesale price must be a positive number'),
    body('retailPrice').optional().isFloat({ min: 0 }).withMessage('Retail price must be a positive number'),
    body('stock').optional().isInt({ min: 0 }).withMessage('Stock must be a non-negative integer'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    try {
      let product = await Product.findById(req.params.id);

      if (!product) {
        return res.status(404).json({ success: false, message: 'Product not found' });
      }

      // Wholesalers can only update their own products
      if (
        req.user.role === 'wholesaler' &&
        product.supplier.toString() !== req.user._id.toString()
      ) {
        return res
          .status(403)
          .json({ success: false, message: 'Not authorized to update this product' });
      }

      const updates = { ...req.body };

      // Handle new images
      if (req.files && req.files.length > 0) {
        const newImages = req.files.map((f) => `/uploads/products/${f.filename}`);
        updates.images = [...(product.images || []), ...newImages];
      }

      if (updates.specifications && typeof updates.specifications === 'string') {
        try {
          updates.specifications = JSON.parse(updates.specifications);
        } catch {
          delete updates.specifications;
        }
      }

      // Convert numeric fields
      ['basePrice', 'wholesalePrice', 'retailPrice', 'stock', 'minWholesaleQty', 'lowStockThreshold'].forEach((f) => {
        if (updates[f] !== undefined) updates[f] = Number(updates[f]);
      });

      product = await Product.findByIdAndUpdate(req.params.id, updates, {
        new: true,
        runValidators: true,
      }).populate('supplier', 'name company');

      res.status(200).json({ success: true, message: 'Product updated successfully', product });
    } catch (error) {
      console.error(error);
      if (error.name === 'CastError') {
        return res.status(404).json({ success: false, message: 'Product not found' });
      }
      res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
  }
);

// ── DELETE /api/products/:id ───────────────────────────────────────────────
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Soft delete
    product.isActive = false;
    await product.save();

    res.status(200).json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    console.error(error);
    if (error.name === 'CastError') {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

module.exports = router;
