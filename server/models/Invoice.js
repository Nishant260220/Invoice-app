const mongoose = require("mongoose");

const InvoiceSchema = new mongoose.Schema({
  invoiceNumber: String,
  customerName: String,
  issueDate: String,
  dueDate: String,
  status: { type: String, default: "DRAFT" },
  total: Number,
  amountPaid: { type: Number, default: 0 },
  balanceDue: Number,
  isArchived: { type: Boolean, default: false }
});

module.exports = mongoose.model("Invoice", InvoiceSchema);