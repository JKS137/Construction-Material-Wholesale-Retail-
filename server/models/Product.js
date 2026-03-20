const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a product name'],
      trim: true,
      maxlength: [200, 'Product name cannot exceed 200 characters'],
    },
    description: {
      type: String,
      required: [true, 'Please provide a product description'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Please provide a category'],
      enum: [
        'cement',
        'bricks',
        'steel',
        'wood',
        'tiles',
        'sand',
        'gravel',
        'paint',
        'plumbing',
        'electrical',
        'hardware',
        'other',
      ],
    },
    sku: {
      type: String,
      required: [true, 'Please provide a SKU'],
      unique: true,
      trim: true,
      uppercase: true,
    },
    images: [{ type: String }],
    supplier: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    basePrice: {
      type: Number,
      required: [true, 'Please provide a base price'],
      min: [0, 'Price cannot be negative'],
    },
    wholesalePrice: {
      type: Number,
      required: [true, 'Please provide a wholesale price'],
      min: [0, 'Price cannot be negative'],
    },
    retailPrice: {
      type: Number,
      required: [true, 'Please provide a retail price'],
      min: [0, 'Price cannot be negative'],
    },
    unit: {
      type: String,
      required: [true, 'Please provide a unit'],
      enum: ['kg', 'ton', 'piece', 'bag', 'sqft', 'meter', 'liter', 'bundle'],
    },
    minWholesaleQty: {
      type: Number,
      default: 1,
      min: [1, 'Minimum wholesale quantity must be at least 1'],
    },
    stock: {
      type: Number,
      required: [true, 'Please provide stock quantity'],
      min: [0, 'Stock cannot be negative'],
      default: 0,
    },
    lowStockThreshold: {
      type: Number,
      default: 10,
    },
    specifications: {
      type: Map,
      of: String,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    ratings: {
      average: { type: Number, default: 0, min: 0, max: 5 },
      count: { type: Number, default: 0 },
    },
  },
  { timestamps: true }
);

// Text index for search
productSchema.index({ name: 'text', description: 'text' });
productSchema.index({ category: 1 });
productSchema.index({ sku: 1 });
productSchema.index({ isActive: 1 });

module.exports = mongoose.model('Product', productSchema);
