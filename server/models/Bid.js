const mongoose = require('mongoose');

const bidSchema = new mongoose.Schema(
  {
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: [true, 'Bid must be associated with an order'],
    },
    supplier: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Bid must have a supplier'],
    },
    amount: {
      type: Number,
      required: [true, 'Please provide a bid amount'],
      min: [0, 'Bid amount cannot be negative'],
    },
    message: {
      type: String,
      trim: true,
      maxlength: [1000, 'Message cannot exceed 1000 characters'],
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

bidSchema.index({ order: 1, supplier: 1 });
bidSchema.index({ status: 1 });

module.exports = mongoose.model('Bid', bidSchema);
