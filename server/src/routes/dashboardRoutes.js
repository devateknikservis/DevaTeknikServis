const express = require('express');
const Transaction = require('../models/Transaction');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

router.get('/summary', async (req, res, next) => {
  try {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const [all, monthly, today, lastItems, partnerTotals] = await Promise.all([
      Transaction.aggregate([
        { $match: { isDeleted: false } },
        { $group: { _id: '$type', total: { $sum: '$amount' } } }
      ]),
      Transaction.aggregate([
        { $match: { isDeleted: false, date: { $gte: monthStart } } },
        { $group: { _id: '$type', total: { $sum: '$amount' } } }
      ]),
      Transaction.aggregate([
        { $match: { isDeleted: false, date: { $gte: todayStart } } },
        { $group: { _id: '$type', total: { $sum: '$amount' } } }
      ]),
      Transaction.find({ isDeleted: false }).populate('createdBy', 'fullName username').sort({ date: -1, createdAt: -1 }).limit(8),
      Transaction.aggregate([
        { $match: { isDeleted: false } },
        { $group: { _id: { user: '$createdBy', type: '$type' }, total: { $sum: '$amount' } } },
        { $lookup: { from: 'users', localField: '_id.user', foreignField: '_id', as: 'user' } },
        { $unwind: '$user' },
        { $group: {
          _id: '$_id.user',
          fullName: { $first: '$user.fullName' },
          username: { $first: '$user.username' },
          totals: { $push: { type: '$_id.type', total: '$total' } }
        } },
        { $sort: { fullName: 1 } }
      ])
    ]);

    const mapTotals = rows => rows.reduce((acc, r) => ({ ...acc, [r._id]: r.total }), { income: 0, expense: 0 });
    const total = mapTotals(all);
    const month = mapTotals(monthly);
    const day = mapTotals(today);

    res.json({
      totalIncome: total.income || 0,
      totalExpense: total.expense || 0,
      net: (total.income || 0) - (total.expense || 0),
      monthIncome: month.income || 0,
      monthExpense: month.expense || 0,
      todayIncome: day.income || 0,
      todayExpense: day.expense || 0,
      lastItems,
      partnerTotals: partnerTotals.map(p => {
        const values = p.totals.reduce((acc, item) => ({ ...acc, [item.type]: item.total }), { income: 0, expense: 0 });
        return {
          userId: p._id,
          fullName: p.fullName,
          username: p.username,
          income: values.income || 0,
          expense: values.expense || 0,
          net: (values.income || 0) - (values.expense || 0)
        };
      })
    });
  } catch (error) { next(error); }
});

module.exports = router;
