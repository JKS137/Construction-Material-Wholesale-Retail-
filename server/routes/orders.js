const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Cart = require('../models/Cart');
const Coupon = require('../models/Coupon');
const Notification = require('../models/Notification');
const { protect, authorize } = require('../middleware/auth');
const generateInvoice = require('../utils/generateInvoice');
const { sendOrderConfirmation } = require('../utils/emailService');

// ── POST /api/orders ───────────────────────────────────────────────────────
router.post(
  '/',
  protect,
  [
    body('items')
      .isArray({ min: 1 })
      .withMessage('Order must have at least one item'),
    body('items.*.product').notEmpty().withMessage('Each item must have a product ID'),
    body('items.*.quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
    body('shippingAddress.street').notEmpty().withMessage('Street is required'),
    body('shippingAddress.city').notEmpty().withMessage('City is required'),
    body('shippingAddress.state').notEmpty().withMessage('State is required'),
    body('shippingAddress.zipCode').notEmpty().withMessage('Zip code is required'),
    body('paymentMethod')
      .isIn(['credit_card', 'debit_card', 'upi', 'cod', 'credit_payment'])
      .withMessage('Invalid payment method'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    try {
      const { items, shippingAddress, paymentMethod, notes, couponCode } = req.body;

      // Fetch products and validate stock
      const orderItems = [];
      let subtotal = 0;

      for (const item of items) {
        const product = await Product.findById(item.product);
        if (!product || !product.isActive) {
          return res.status(404).json({
            success: false,
            message: `Product not found: ${item.product}`,
          });
        }

        if (product.stock < item.quantity) {
          return res.status(400).json({
            success: false,
            message: `Insufficient stock for ${product.name}. Available: ${product.stock}`,
          });
        }

        // Determine price based on user role and quantity
        let price = product.retailPrice;
        if (
          (req.user.role === 'wholesaler' || req.user.role === 'admin') &&
          item.quantity >= product.minWholesaleQty
        ) {
          price = product.wholesalePrice;
        }

        const total = price * item.quantity;
        subtotal += total;

        orderItems.push({
          product: product._id,
          name: product.name,
          quantity: item.quantity,
          price,
          total,
        });
      }

      // Apply coupon if provided
      let discount = 0;
      if (couponCode) {
        const coupon = await Coupon.findOne({
          code: couponCode.toUpperCase(),
          isActive: true,
          validFrom: { $lte: new Date() },
          validUntil: { $gte: new Date() },
        });

        if (!coupon) {
          return res.status(400).json({ success: false, message: 'Invalid or expired coupon' });
        }

        if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
          return res.status(400).json({ success: false, message: 'Coupon usage limit reached' });
        }

        if (subtotal < coupon.minOrderAmount) {
          return res.status(400).json({
            success: false,
            message: `Minimum order amount for this coupon is ₹${coupon.minOrderAmount}`,
          });
        }

        if (coupon.discountType === 'percentage') {
          discount = (subtotal * coupon.discountValue) / 100;
          if (coupon.maxDiscount) {
            discount = Math.min(discount, coupon.maxDiscount);
          }
        } else {
          discount = Math.min(coupon.discountValue, subtotal);
        }

        // Increment coupon usage
        coupon.usedCount += 1;
        await coupon.save();
      }

      // Tax: 18% GST
      const taxableAmount = subtotal - discount;
      const tax = Math.round(taxableAmount * 0.18 * 100) / 100;
      const totalAmount = Math.round((taxableAmount + tax) * 100) / 100;

      // Create order
      const order = await Order.create({
        customer: req.user._id,
        items: orderItems,
        subtotal,
        discount,
        tax,
        totalAmount,
        shippingAddress,
        paymentMethod,
        notes,
        couponCode: couponCode ? couponCode.toUpperCase() : undefined,
        paymentStatus: paymentMethod === 'cod' ? 'pending' : 'pending',
      });

      // Deduct stock
      for (const item of items) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { stock: -item.quantity },
        });
      }

      // Clear cart if exists
      await Cart.findOneAndUpdate(
        { user: req.user._id },
        { items: [] }
      );

      // Create notification
      await Notification.create({
        user: req.user._id,
        title: 'Order Placed',
        message: `Your order ${order.orderNumber} has been placed successfully.`,
        type: 'order',
        link: `/orders/${order._id}`,
      });

      // Send confirmation email (non-blocking)
      const populatedOrder = await Order.findById(order._id);
      sendOrderConfirmation(populatedOrder, req.user);

      res.status(201).json({
        success: true,
        message: 'Order placed successfully',
        order,
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
  }
);

// ── GET /api/orders ────────────────────────────────────────────────────────
router.get('/', protect, async (req, res) => {
  try {
    const { page = 1, limit = 10, status, paymentStatus } = req.query;

    const filter = {};

    // Non-admin users see only their own orders
    if (req.user.role !== 'admin' && req.user.role !== 'wholesaler') {
      filter.customer = req.user._id;
    }

    if (status) filter.orderStatus = status;
    if (paymentStatus) filter.paymentStatus = paymentStatus;

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const total = await Order.countDocuments(filter);

    const orders = await Order.find(filter)
      .populate('customer', 'name email phone')
      .populate('items.product', 'name images category')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    res.status(200).json({
      success: true,
      count: orders.length,
      total,
      totalPages: Math.ceil(total / limitNum),
      currentPage: pageNum,
      orders,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// ── GET /api/orders/:id ────────────────────────────────────────────────────
router.get('/:id', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('customer', 'name email phone address')
      .populate('items.product', 'name images category unit');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Only admin/wholesaler or the owner can view
    if (
      req.user.role !== 'admin' &&
      req.user.role !== 'wholesaler' &&
      order.customer._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    res.status(200).json({ success: true, order });
  } catch (error) {
    console.error(error);
    if (error.name === 'CastError') {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// ── PUT /api/orders/:id/status ─────────────────────────────────────────────
router.put(
  '/:id/status',
  protect,
  authorize('admin', 'wholesaler'),
  [
    body('orderStatus')
      .optional()
      .isIn(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'])
      .withMessage('Invalid order status'),
    body('paymentStatus')
      .optional()
      .isIn(['pending', 'paid', 'failed', 'refunded'])
      .withMessage('Invalid payment status'),
    body('trackingNumber').optional().trim(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    try {
      const { orderStatus, paymentStatus, trackingNumber } = req.body;

      const order = await Order.findById(req.params.id).populate('customer', 'name email');

      if (!order) {
        return res.status(404).json({ success: false, message: 'Order not found' });
      }

      if (orderStatus) order.orderStatus = orderStatus;
      if (paymentStatus) order.paymentStatus = paymentStatus;
      if (trackingNumber) order.trackingNumber = trackingNumber;

      await order.save();

      // Notify customer of status change
      if (orderStatus) {
        await Notification.create({
          user: order.customer._id,
          title: 'Order Status Updated',
          message: `Your order ${order.orderNumber} status has been updated to ${orderStatus}.`,
          type: 'order',
          link: `/orders/${order._id}`,
        });
      }

      res.status(200).json({ success: true, message: 'Order status updated', order });
    } catch (error) {
      console.error(error);
      if (error.name === 'CastError') {
        return res.status(404).json({ success: false, message: 'Order not found' });
      }
      res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
  }
);

// ── GET /api/orders/:id/invoice ────────────────────────────────────────────
router.get('/:id/invoice', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate(
      'customer',
      'name email phone address'
    );

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Only admin/wholesaler or the order owner
    if (
      req.user.role !== 'admin' &&
      req.user.role !== 'wholesaler' &&
      order.customer._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    // Set invoice number if not already set
    if (!order.invoice || !order.invoice.number) {
      order.invoice = {
        number: `INV-${order.orderNumber}`,
        generatedAt: new Date(),
        url: `/api/orders/${order._id}/invoice`,
      };
      await order.save();
    }

    const pdfBuffer = await generateInvoice(order, order.customer);

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="invoice-${order.orderNumber}.pdf"`,
      'Content-Length': pdfBuffer.length,
    });

    res.send(pdfBuffer);
  } catch (error) {
    console.error(error);
    if (error.name === 'CastError') {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

module.exports = router;
