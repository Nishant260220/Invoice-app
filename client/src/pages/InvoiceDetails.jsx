import { useParams } from "react-router-dom";
import { useState, useEffect } from "react";

export default function InvoiceDetails() {
  const { id } = useParams();

  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState("");

  // Fetch invoice from backend
  useEffect(() => {
    const fetchInvoice = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/invoices/${id}`);
        if (!res.ok) throw new Error("Failed to fetch");
        const data = await res.json();
        setInvoice({
          ...data.invoice,
          items: data.lines,
          payments: data.payments,
        });
        setLoading(false);
      } catch (err) {
        alert("Failed to load invoice");
      }
    };
    fetchInvoice();
  }, [id]);

  if (loading) return <p>Loading...</p>;
  if (!invoice) return <p>Invoice not found</p>;

  // Calculations

  const items = invoice.items || [];
  const payments = invoice.payments || [];

  const total = items.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0,
  );

  const amountPaid = payments.reduce((sum, p) => sum + p.amount , 0);
  const balanceDue = total - amountPaid;

  // Add payment handler
  const addPayment = async () => {
    try {
      const amount = Number(paymentAmount);

      if (amount <= 0) return alert("Amount must be greater than 0");
      if (amount > balanceDue) return alert("Cannot overpay invoice");

      const res = await fetch(
        `http://localhost:5000/api/invoices/${id}/payments`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ amount }),
        },
      );

      if (!res.ok) throw new Error("Payment failed");

      const refreshed = await fetch(`http://localhost:5000/api/invoices/${id}`);
      const data = await refreshed.json();
      
      setInvoice({
        ...data.invoice,
        items: data.lines,
        payments: data.payments,
      });
      setPaymentAmount("");
      setShowModal(false);
    } catch (err) {
      alert("Something went wrong");
    }
  };

  return (
    <div className="container">
      {/* Header */}
      <div className="header">
        <div>
          <h1>Invoice {invoice.invoiceNumber}</h1>
          <p>Customer: {invoice.customerName}</p>
        </div>
        <div className={`status ${invoice.status}`}>{invoice.status}</div>
      </div>

      <div className="dates">
        <p>
          <strong>Issue:</strong> {invoice.issueDate}
        </p>
        <p>
          <strong>Due:</strong> {invoice.dueDate}
        </p>
      </div>

      {/* Line Items */}
      <h2>Line Items</h2>
      <table className="table">
        <thead>
          <tr>
            <th>Description</th>
            <th>Qty</th>
            <th>Unit Price</th>
            <th>Line Total</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, i) => (
            <tr key={i}>
              <td>{item.description}</td>
              <td>{item.quantity}</td>
              <td>₹{item.unitPrice}</td>
              <td>₹{item.quantity * item.unitPrice}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totals */}
      <div className="totals">
        <p>Total: ₹{total}</p>
        <p>Amount Paid: ₹{amountPaid}</p>
        <p>
          <strong>Balance Due: ₹{balanceDue}</strong>
        </p>
      </div>

      {/* Payments */}
      <h2>Payments</h2>
      <div className="payments">
        {payments.map((p, i) => (
          <div key={i} className="payment">
            ₹{p.amount} on {p.paymentDate}
          </div>
        ))}
      </div>

      <button className="add-btn" onClick={() => setShowModal(true)}>
        Add Payment
      </button>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>Add Payment</h3>
              <button className="close-btn" onClick={() => setShowModal(false)}>
                ×
              </button>
            </div>

            <label>Payment Amount</label>
            <input
              type="number"
              placeholder="Enter amount"
              value={paymentAmount}
              onChange={(e) => setPaymentAmount(e.target.value)}
            />

            <div className="modal-actions">
              <button
                className="btn primary"
                onClick={addPayment}
                disabled={balanceDue === 0}
              >
                Add Payment
              </button>
              <button
                className="btn secondary"
                onClick={() => setShowModal(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
