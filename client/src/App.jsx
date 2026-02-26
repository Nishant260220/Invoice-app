import { Routes, Route } from "react-router-dom";
import InvoiceDetails from "./pages/InvoiceDetails.jsx";

function App() {
  return (
    <Routes>
      <Route path="/invoices/:id" element={<InvoiceDetails />} />
      <Route path="/" element={<h1>Home</h1>} />
    </Routes>
  );
}

export default App;