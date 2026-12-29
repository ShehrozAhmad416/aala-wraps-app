const Order = require('../models/Order');
const StockItem = require('../models/StockItem');
const handleError = require('../utils/handleError');

// GET /api/reports/summary (owner) — revenue only counts Completed (paid) orders
async function summary(req, res) {
  try {
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const weekAgo = new Date(startOfDay.getTime() - 6 * 24 * 3600 * 1000);

    const completed = { status: 'Completed' };
    const sumSince = async (from) => {
      const [r] = await Order.aggregate([
        { $match: { ...completed, updatedAt: { $gte: from } } },
        { $group: { _id: null, revenue: { $sum: '$total' }, orders: { $sum: 1 } } },
      ]);
      return { revenue: r?.revenue || 0, orders: r?.orders || 0 };
    };

    const [today, month, byDay, byCategory, statusCounts, stock] = await Promise.all([
      sumSince(startOfDay),
      sumSince(startOfMonth),
      Order.aggregate([
        { $match: { ...completed, updatedAt: { $gte: weekAgo } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$updatedAt', timezone: '+05:00' } }, revenue: { $sum: '$total' } } },
        { $sort: { _id: 1 } },
      ]),
      Order.aggregate([
        { $match: { ...completed, updatedAt: { $gte: startOfMonth } } },
        { $group: { _id: '$category', revenue: { $sum: '$total' }, orders: { $sum: 1 } } },
        { $sort: { revenue: -1 } },
      ]),
      Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      StockItem.find(),
    ]);

    // Fill missing days with 0 so the chart always shows 7 bars.
    const days = [];
    for (let i = 0; i < 7; i += 1) {
      const d = new Date(weekAgo.getTime() + i * 24 * 3600 * 1000 + 5 * 3600 * 1000);
      const key = d.toISOString().slice(0, 10);
      days.push({ date: key, revenue: byDay.find((x) => x._id === key)?.revenue || 0 });
    }

    return res.status(200).json({
      today,
      month,
      last7Days: days,
      byCategory: byCategory.map((c) => ({ category: c._id, revenue: c.revenue, orders: c.orders })),
      statusCounts: Object.fromEntries(statusCounts.map((s) => [s._id, s.count])),
      lowStock: stock.filter((s) => s.isLow).map((s) => ({ id: s._id, name: s.name, quantity: s.quantity, unit: s.unit })),
    });
  } catch (error) {
    return handleError(res, error);
  }
}

module.exports = { summary };
