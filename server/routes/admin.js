const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const { protect, authorize } = require('../middleware/auth');

// ── GET /api/admin/dashboard ───────────────────────────────────────────────
router.get('/dashboard', protect, authorize('admin'), async (req, res) => {
  try {
    // Aggregate stats in parallel
    const [
      totalUsers,
      totalOrders,
      totalProducts,
      revenueAgg,
      orderStatusCounts,
      recentOrders,
      newUsersToday,
      lowStockCount,
    ] = await Promise.all([
      User.countDocuments({ isActive: true }),

      Order.countDocuments(),

      Product.countDocuments({ isActive: true }),

      Order.aggregate([
        { $match: { paymentStatus: 'paid' } },
        { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' } } },
      ]),

      Order.aggregate([
        {
          $group: {
            _id: '$orderStatus',
            count: { $sum: 1 },
          },
        },
      ]),

      Order.find()
        .populate('customer', 'name email')
        .sort({ createdAt: -1 })
        .limit(10),

      User.countDocuments({
        createdAt: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) },
      }),

      Product.countDocuments({
        $expr: { $lte: ['$stock', '$lowStockThreshold'] },
        isActive: true,
      }),
    ]);

    const totalRevenue =
      revenueAgg.length > 0 ? revenueAgg[0].totalRevenue : 0;

    // Order status breakdown
    const statusMap = {};
    orderStatusCounts.forEach((s) => {
      statusMap[s._id] = s.count;
    });

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalOrders,
        totalProducts,
        totalRevenue,
        newUsersToday,
        lowStockProducts: lowStockCount,
        orderStatus: {
          pending: statusMap.pending || 0,
          confirmed: statusMap.confirmed || 0,
          processing: statusMap.processing || 0,
          shipped: statusMap.shipped || 0,
          delivered: statusMap.delivered || 0,
          cancelled: statusMap.cancelled || 0,
        },
      },
      recentOrders,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// ── GET /api/admin/users ───────────────────────────────────────────────────
router.get('/users', protect, authorize('admin'), async (req, res) => {
  try {
    const { page = 1, limit = 20, role, search, active } = req.query;

    const filter = {};
    if (role) filter.role = role;
    if (active !== undefined) filter.isActive = active === 'true';
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const total = await User.countDocuments(filter);
    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    res.status(200).json({
      success: true,
      count: users.length,
      total,
      totalPages: Math.ceil(total / limitNum),
      currentPage: pageNum,
      users,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// ── PUT /api/admin/users/:id ───────────────────────────────────────────────
router.put(
  '/users/:id',
  protect,
  authorize('admin'),
  [
    body('role')
      .optional()
      .isIn(['admin', 'wholesaler', 'retailer', 'customer'])
      .withMessage('Invalid role'),
    body('isActive').optional().isBoolean().withMessage('isActive must be boolean'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    try {
      const { role, isActive } = req.body;

      // Prevent admin from deactivating themselves
      if (req.params.id === req.user._id.toString() && isActive === false) {
        return res.status(400).json({
          success: false,
          message: 'You cannot deactivate your own account',
        });
      }

      const updates = {};
      if (role !== undefined) updates.role = role;
      if (isActive !== undefined) updates.isActive = isActive;

      const user = await User.findByIdAndUpdate(req.params.id, updates, {
        new: true,
        runValidators: true,
      }).select('-password');

      if (!user) {
        return res.status(404).json({ success: false, message: 'User not found' });
      }

      res.status(200).json({ success: true, message: 'User updated', user });
    } catch (error) {
      console.error(error);
      if (error.name === 'CastError') {
        return res.status(404).json({ success: false, message: 'User not found' });
      }
      res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
  }
);

// ── GET /api/admin/analytics ───────────────────────────────────────────────
router.get('/analytics', protect, authorize('admin'), async (req, res) => {
  try {
    const { months = 6 } = req.query;
    const numMonths = parseInt(months, 10);

    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - numMonths + 1);
    startDate.setDate(1);
    startDate.setHours(0, 0, 0, 0);

    // Monthly revenue aggregation
    const monthlyRevenue = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate },
          paymentStatus: 'paid',
        },
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          revenue: { $sum: '$totalAmount' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    // Monthly order count (all statuses)
    const monthlyOrders = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          totalOrders: { $sum: 1 },
          pendingOrders: {
            $sum: { $cond: [{ $eq: ['$orderStatus', 'pending'] }, 1, 0] },
          },
          deliveredOrders: {
            $sum: { $cond: [{ $eq: ['$orderStatus', 'delivered'] }, 1, 0] },
          },
          cancelledOrders: {
            $sum: { $cond: [{ $eq: ['$orderStatus', 'cancelled'] }, 1, 0] },
          },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    // Top 10 products by order count
    const topProducts = await Order.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.product',
          name: { $first: '$items.name' },
          totalQuantity: { $sum: '$items.quantity' },
          totalRevenue: { $sum: '$items.total' },
          orderCount: { $sum: 1 },
        },
      },
      { $sort: { totalRevenue: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: '_id',
          as: 'productInfo',
        },
      },
      {
        $project: {
          name: 1,
          totalQuantity: 1,
          totalRevenue: 1,
          orderCount: 1,
          category: { $arrayElemAt: ['$productInfo.category', 0] },
          unit: { $arrayElemAt: ['$productInfo.unit', 0] },
        },
      },
    ]);

    // Revenue by category
    const revenueByCategory = await Order.aggregate([
      { $match: { createdAt: { $gte: startDate }, paymentStatus: 'paid' } },
      { $unwind: '$items' },
      {
        $lookup: {
          from: 'products',
          localField: 'items.product',
          foreignField: '_id',
          as: 'product',
        },
      },
      { $unwind: { path: '$product', preserveNullAndEmpty: true } },
      {
        $group: {
          _id: '$product.category',
          revenue: { $sum: '$items.total' },
          quantity: { $sum: '$items.quantity' },
        },
      },
      { $sort: { revenue: -1 } },
    ]);

    // New user registrations by month
    const newUsers = await User.aggregate([
      {
        $match: { createdAt: { $gte: startDate } },
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            role: '$role',
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    // Overall stats
    const overallStats = await Order.aggregate([
      {
        $group: {
          _id: null,
          totalRevenue: {
            $sum: { $cond: [{ $eq: ['$paymentStatus', 'paid'] }, '$totalAmount', 0] },
          },
          totalOrders: { $sum: 1 },
          averageOrderValue: { $avg: '$totalAmount' },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      analytics: {
        monthlyRevenue,
        monthlyOrders,
        topProducts,
        revenueByCategory,
        newUsers,
        overall: overallStats[0] || { totalRevenue: 0, totalOrders: 0, averageOrderValue: 0 },
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

module.exports = router;
