const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Bid = require('../models/Bid');
const Order = require('../models/Order');
const Notification = require('../models/Notification');
const { protect, authorize } = require('../middleware/auth');

// ── POST /api/bids ─────────────────────────────────────────────────────────
router.post(
  '/',
  protect,
  authorize('wholesaler', 'admin'),
  [
    body('orderId').notEmpty().withMessage('Order ID is required'),
    body('amount').isFloat({ min: 0 }).withMessage('Bid amount must be a positive number'),
    body('message').optional().trim(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    try {
      const { orderId, amount, message } = req.body;

      const order = await Order.findById(orderId);
      if (!order) {
        return res.status(404).json({ success: false, message: 'Order not found' });
      }

      // Check if order is in a biddable state
      if (!['pending', 'confirmed'].includes(order.orderStatus)) {
        return res.status(400).json({
          success: false,
          message: 'Cannot bid on an order that is already processing or completed',
        });
      }

      // Check if supplier already has a pending bid on this order
      const existingBid = await Bid.findOne({
        order: orderId,
        supplier: req.user._id,
        status: 'pending',
      });

      if (existingBid) {
        return res.status(400).json({
          success: false,
          message: 'You already have a pending bid for this order',
        });
      }

      const bid = await Bid.create({
        order: orderId,
        supplier: req.user._id,
        amount,
        message,
      });

      // Notify customer
      await Notification.create({
        user: order.customer,
        title: 'New Bid Received',
        message: `A supplier has placed a bid of ₹${amount} on your order ${order.orderNumber}.`,
        type: 'order',
        link: `/orders/${order._id}`,
      });

      await bid.populate('supplier', 'name company');
      await bid.populate('order', 'orderNumber totalAmount');

      res.status(201).json({ success: true, message: 'Bid placed successfully', bid });
    } catch (error) {
      console.error(error);
      res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
  }
);

// ── GET /api/bids/order/:orderId ───────────────────────────────────────────
router.get('/order/:orderId', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Only admin or the order owner can see bids
    if (
      req.user.role !== 'admin' &&
      order.customer.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const bids = await Bid.find({ order: req.params.orderId })
      .populate('supplier', 'name company email phone')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: bids.length, bids });
  } catch (error) {
    console.error(error);
    if (error.name === 'CastError') {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// ── PUT /api/bids/:id/accept ───────────────────────────────────────────────
router.put('/:id/accept', protect, async (req, res) => {
  try {
    const bid = await Bid.findById(req.params.id).populate('order');

    if (!bid) {
      return res.status(404).json({ success: false, message: 'Bid not found' });
    }

    // Only the order customer or admin can accept a bid
    const order = bid.order;
    if (
      req.user.role !== 'admin' &&
      order.customer.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    if (bid.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Bid is already ${bid.status}`,
      });
    }

    // Accept this bid
    bid.status = 'accepted';
    await bid.save();

    // Reject all other pending bids for the same order
    await Bid.updateMany(
      { order: order._id, _id: { $ne: bid._id }, status: 'pending' },
      { status: 'rejected' }
    );

    // Update order status to confirmed
    await Order.findByIdAndUpdate(order._id, { orderStatus: 'confirmed' });

    // Notify the supplier
    await Notification.create({
      user: bid.supplier,
      title: 'Bid Accepted',
      message: `Your bid of ₹${bid.amount} for order ${order.orderNumber} has been accepted!`,
      type: 'order',
      link: `/orders/${order._id}`,
    });

    await bid.populate('supplier', 'name company email');
    await bid.populate('order', 'orderNumber totalAmount orderStatus');

    res.status(200).json({ success: true, message: 'Bid accepted', bid });
  } catch (error) {
    console.error(error);
    if (error.name === 'CastError') {
      return res.status(404).json({ success: false, message: 'Bid not found' });
    }
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// ── PUT /api/bids/:id/reject ───────────────────────────────────────────────
router.put('/:id/reject', protect, async (req, res) => {
  try {
    const bid = await Bid.findById(req.params.id).populate('order');

    if (!bid) {
      return res.status(404).json({ success: false, message: 'Bid not found' });
    }

    const order = bid.order;

    // Only admin or the order customer can reject
    if (
      req.user.role !== 'admin' &&
      order.customer.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    if (bid.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Bid is already ${bid.status}`,
      });
    }

    bid.status = 'rejected';
    await bid.save();

    // Notify supplier of rejection
    await Notification.create({
      user: bid.supplier,
      title: 'Bid Rejected',
      message: `Your bid for order ${order.orderNumber} has been rejected.`,
      type: 'order',
      link: `/orders/${order._id}`,
    });

    await bid.populate('supplier', 'name company email');

    res.status(200).json({ success: true, message: 'Bid rejected', bid });
  } catch (error) {
    console.error(error);
    if (error.name === 'CastError') {
      return res.status(404).json({ success: false, message: 'Bid not found' });
    }
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

module.exports = router;
