const invoiceModel = require('../models/invoiceModel');

exports.getAll = async (req, res, next) => {
  try {
    const rows = await invoiceModel.getAll();
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const id = req.params.id;
  // Thử trả về hóa đơn đầy đủ kèm các mục; nếu không có thì dùng row cơ bản
    if (typeof invoiceModel.getFullById === 'function') {
      const full = await invoiceModel.getFullById(id);
      if (!full) return res.status(404).json({ message: 'Invoice not found' });
      return res.json(full);
    }

    const invoice = await invoiceModel.getById(id);
    if (!invoice) return res.status(404).json({ message: 'Invoice not found' });
    res.json({ invoice, items: [], total: invoice.tong_tien });
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { ma_order, ma_ban, ma_kh, tong_tien, phuong_thuc } = req.body;
    const id = await invoiceModel.create({ ma_order, ma_ban, ma_kh, tong_tien, phuong_thuc });
    res.status(201).json({ message: 'Invoice created', id });
  } catch (err) {
    next(err);
  }
};

exports.pay = async (req, res, next) => {
  try {
    const id = req.params.id;
    const { phuong_thuc } = req.body;
    await invoiceModel.pay(id, { phuong_thuc });
    res.json({ message: 'Payment successful' });
  } catch (err) {
    next(err);
  }
};
