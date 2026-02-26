const express = require("express");
const router = express.Router();
const Invoice = require("../models/Invoice");
const InvoiceLine = require("../models/InvoiceLine");
const Payment = require("../models/Payment");

// GET Invoice Details
router.get("/:id", async (req, res) => {
  const invoice = await Invoice.findById(req.params.id);
  const lines = await InvoiceLine.find({ invoiceId: req.params.id });
  const payments = await Payment.find({ invoiceId: req.params.id });

  res.json({ invoice, lines, payments });
});

// Add Payment
router.post("/:id/payments", async (req, res) => {
  const { amount } = req.body;
  const invoice = await Invoice.findById(req.params.id);
  if (!invoice) return res.status(404).json({ msg: "Invoice not found" });

  const numericAmount = Number(amount);
  if (numericAmount <= 0) return res.status(400).json({ msg: "Invalid amount" });
  if (numericAmount > invoice.balanceDue)
    return res.status(400).json({ msg: "Overpayment not allowed" });

  const payment = await Payment.create({
    invoiceId: invoice._id,
    amount,
    paymentDate: new Date().toISOString().split("T")[0]
  });

  invoice.amountPaid += numericAmount;
  invoice.balanceDue -= numericAmount;
  if (invoice.balanceDue === 0) invoice.status = "PAID";

  await invoice.save();

  res.json(payment);
});

// Archive Invoice
router.post("/archive", async (req, res) => {
  const { id } = req.body;
  await Invoice.findByIdAndUpdate(id, { isArchived: true });
  res.json({ msg: "Archived" });
});

// Restore Invoice
router.post("/restore", async (req, res) => {
  const { id } = req.body;
  await Invoice.findByIdAndUpdate(id, { isArchived: false });
  res.json({ msg: "Restored" });
});

module.exports = router;