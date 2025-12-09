import "./TransactionTable.css";

export default function TransactionTable({ data }) {
  if (!data || data.length === 0) {
    return (
      <div className="no-results">
        <div className="no-results-box">
          <span className="emoji">🔍</span>
          <p>No results found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="table-wrapper">
      <table className="transaction-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Customer Name</th>
            <th>Phone</th>
            <th>Product</th>
            <th>Category</th>
            <th>Quantity</th>
            <th>Unit Price</th>
            <th>Discount %</th>
            <th>Total Amount</th>
            <th>Final Amount</th>
            <th>Payment</th>
            <th>Status</th>
          </tr>
        </thead>

        <tbody>
          {data.map((row, idx) => (
            <tr key={idx}>
              <td>{new Date(row.date).toLocaleDateString()}</td>
              <td>{row.customer?.name || "N/A"}</td>
              <td>{row.customer?.phone || "N/A"}</td>
              <td>{row.product?.name || "N/A"}</td>
              <td>{row.product?.category || "N/A"}</td>
              <td>{row.sales?.quantity || 0}</td>
              <td>${(row.sales?.price_per_unit || 0).toFixed(2)}</td>
              <td>{row.sales?.discount_percentage || 0}%</td>
              <td>${(row.sales?.total_amount || 0).toFixed(2)}</td>
              <td className="final-amount">
                ${(row.sales?.final_amount || 0).toFixed(2)}
              </td>
              <td>{row.payment_method || "N/A"}</td>

              <td>
                <span className={`status-badge ${row.order_status?.toLowerCase()}`}>
                  {row.order_status || "N/A"}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
