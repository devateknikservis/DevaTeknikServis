const express = require('express');
const Transaction = require('../models/Transaction');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

function buildFilter(query) {
  const filter = { isDeleted: false };
  if (query.type && ['income', 'expense'].includes(query.type)) filter.type = query.type;
  if (query.start || query.end) {
    filter.date = {};
    if (query.start) filter.date.$gte = new Date(query.start);
    if (query.end) filter.date.$lte = new Date(query.end);
  }
  return filter;
}

router.get('/', async (req, res, next) => {
  try {
    const items = await Transaction.find(buildFilter(req.query))
      .populate('createdBy', 'fullName username')
      .sort({ date: -1, createdAt: -1 });
    res.json(items);
  } catch (error) { next(error); }
});

router.post('/', async (req, res, next) => {
  try {
    const { type, amount, category, description, date } = req.body;
    if (!['income', 'expense'].includes(type)) return res.status(400).json({ message: 'Tür hatalı' });
    if (!amount || Number(amount) <= 0) return res.status(400).json({ message: 'Tutar sıfırdan büyük olmalı' });
    if (!category) return res.status(400).json({ message: 'Kategori gerekli' });

    const item = await Transaction.create({
      type,
      amount: Number(amount),
      category,
      description,
      date: date ? new Date(date) : new Date(),
      createdBy: req.user._id
    });
    const populated = await item.populate('createdBy', 'fullName username');
    res.status(201).json(populated);
  } catch (error) { next(error); }
});

router.put('/:id', async (req, res, next) => {
  try {
    const allowed = ['type', 'amount', 'category', 'description', 'date'];
    const update = {};
    allowed.forEach(k => {
      if (req.body[k] !== undefined) update[k] = k === 'amount' ? Number(req.body[k]) : req.body[k];
    });
    if (update.date) update.date = new Date(update.date);

    const item = await Transaction.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      update,
      { new: true, runValidators: true }
    ).populate('createdBy', 'fullName username');

    if (!item) return res.status(404).json({ message: 'Kayıt bulunamadı' });
    res.json(item);
  } catch (error) { next(error); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const item = await Transaction.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      { isDeleted: true },
      { new: true }
    );
    if (!item) return res.status(404).json({ message: 'Kayıt bulunamadı' });
    res.json({ message: 'Kayıt silindi' });
  } catch (error) { next(error); }
});

module.exports = router;
