const mongoose = require("mongoose");

const PaymentSchema = new mongoose.Schema({
  invoiceId: { type: mongoose.Schema.Types.ObjectId, ref: "Invoice" },
  amount: Number,
  paymentDate: String
});

module.exports = mongoose.model("Payment", PaymentSchema);