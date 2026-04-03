import { useState, useEffect } from "react";
import { getShipments, createShipment, updateShipment, deleteShipment, getCustomers } from "../services/api";

export default function Shipments() {
  const [shipments, setShipments] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ customer_id: "", origin: "", destination: "", weight: "", status: "Pending", estimated_delivery: "" });

  const loadData = () => {
    getShipments().then((res) => setShipments(res.data)).catch(() => {});
    getCustomers().then((res) => setCustomers(res.data)).catch(() => {});
  };

  useEffect(() => { loadData(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editing) {
      await updateShipment(editing.id, form);
    } else {
      await createShipment(form);
    }
    setShowModal(false);
    setEditing(null);
    setForm({ customer_id: "", origin: "", destination: "", weight: "", status: "Pending", estimated_delivery: "" });
    loadData();
  };

  const handleEdit = (s) => {
    setEditing(s);
    setForm({
      customer_id: s.customer_id || "",
      origin: s.origin,
      destination: s.destination,
      weight: s.weight,
      status: s.status,
      estimated_delivery: s.estimated_delivery ? s.estimated_delivery.split("T")[0] : "",
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Delete this shipment?")) {
      await deleteShipment(id);
      loadData();
    }
  };

  const statusClass = (status) => {
    const map = { Pending: "pending", "In Transit": "in-transit", Delivered: "delivered", Cancelled: "cancelled" };
    return map[status] || "pending";
  };

  return (
    <div>
      <div className="page-header">
        <h1>Shipments</h1>
        <button className="btn btn-primary" onClick={() => { setEditing(null); setForm({ customer_id: "", origin: "", destination: "", weight: "", status: "Pending", estimated_delivery: "" }); setShowModal(true); }}>
          + New Shipment
        </button>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Tracking #</th>
              <th>Customer</th>
              <th>Origin</th>
              <th>Destination</th>
              <th>Weight (kg)</th>
              <th>Status</th>
              <th>Est. Delivery</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {shipments.length === 0 ? (
              <tr><td colSpan="8" style={{ textAlign: "center", padding: "40px", color: "#999" }}>No shipments yet</td></tr>
            ) : (
              shipments.map((s) => (
                <tr key={s.id}>
                  <td><strong>{s.tracking_number}</strong></td>
                  <td>{s.customer_name || "-"}</td>
                  <td>{s.origin}</td>
                  <td>{s.destination}</td>
                  <td>{s.weight}</td>
                  <td><span className={`badge ${statusClass(s.status)}`}>{s.status}</span></td>
                  <td>{s.estimated_delivery ? new Date(s.estimated_delivery).toLocaleDateString() : "-"}</td>
                  <td>
                    <div className="btn-group">
                      <button className="btn btn-sm btn-secondary" onClick={() => handleEdit(s)}>Edit</button>
                      <button className="btn btn-sm btn-danger" onClick={() => handleDelete(s.id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>{editing ? "Edit Shipment" : "New Shipment"}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Customer</label>
                <select value={form.customer_id} onChange={(e) => setForm({ ...form, customer_id: e.target.value })}>
                  <option value="">Select customer</option>
                  {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Origin</label>
                <input required value={form.origin} onChange={(e) => setForm({ ...form, origin: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Destination</label>
                <input required value={form.destination} onChange={(e) => setForm({ ...form, destination: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Weight (kg)</label>
                <input type="number" step="0.01" value={form.weight} onChange={(e) => setForm({ ...form, weight: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Status</label>
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option>Pending</option>
                  <option>In Transit</option>
                  <option>Delivered</option>
                  <option>Cancelled</option>
                </select>
              </div>
              <div className="form-group">
                <label>Estimated Delivery</label>
                <input type="date" value={form.estimated_delivery} onChange={(e) => setForm({ ...form, estimated_delivery: e.target.value })} />
              </div>
              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editing ? "Update" : "Create"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
