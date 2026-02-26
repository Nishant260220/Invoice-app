const mongoose = require("mongoose");
const Invoice = require("./models/Invoice");
const InvoiceLine = require("./models/InvoiceLine");

mongoose.connect("mongodb://127.0.0.1:27017/invoiceDB")
  .then(async () => {
    console.log("MongoDB Connected for Seeding");

    // Create Invoice
    const invoice = await Invoice.create({
      invoiceNumber: "INV-001",
      customerName: "Nishant Tyagi",
      issueDate: "2026-02-25",
      dueDate: "2026-03-10",
      total: 12000,
      amountPaid: 0,
      balanceDue: 12000
    });
    
    // Create Line Items
    await InvoiceLine.create([
      {
        invoiceId: invoice._id,
        description: "Web Design",
        quantity: 2,
        unitPrice: 5000,
        lineTotal: 10000
      },
      {
        invoiceId: invoice._id,
        description: "Hosting",
        quantity: 1,
        unitPrice: 2000,
        lineTotal: 2000
      }
    ]);

    console.log("Sample invoice created:");
    console.log("Invoice ID:", invoice._id);

    process.exit();
  })
  .catch(err => console.log(err));