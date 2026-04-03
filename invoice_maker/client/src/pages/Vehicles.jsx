import { useState, useEffect } from "react";
import { getVehicles, createVehicle, updateVehicle, deleteVehicle } from "../services/api";

export default function Vehicles() {
  const [vehicles, setVehicles] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ vehicle_number: "", type: "", capacity: "", status: "Available", driver_name: "", driver_phone: "" });

  const loadData = () => {
    getVehicles().then((res) => setVehicles(res.data)).catch(() => {});
  };

  useEffect(() => { loadData(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editing) {
      await updateVehicle(editing.id, form);
    } else {
      await createVehicle(form);
    }
    setShowModal(false);
    setEditing(null);
    setForm({ vehicle_number: "", type: "", capacity: "", status: "Available", driver_name: "", driver_phone: "" });
    loadData();
  };

  const handleEdit = (v) => {
    setEditing(v);
    setForm({
      vehicle_number: v.vehicle_number,
      type: v.type || "",
      capacity: v.capacity || "",
      status: v.status,
      driver_name: v.driver_name || "",
      driver_phone: v.driver_phone || "",
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Delete this vehicle?")) {
      await deleteVehicle(id);
      loadData();
    }
  };

  const statusClass = (status) => {
    const map = { Available: "available", "On Trip": "on-trip", Maintenance: "maintenance" };
    return map[status] || "available";
  };

  return (
    <div>
      <div className="page-header">
        <h1>Vehicles</h1>
        <button className="btn btn-primary" onClick={() => { setEditing(null); setForm({ vehicle_number: "", type: "", capacity: "", status: "Available", driver_name: "", driver_phone: "" }); setShowModal(true); }}>
          + New Vehicle
        </button>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Vehicle #</th>
              <th>Type</th>
              <th>Capacity (kg)</th>
              <th>Status</th>
              <th>Driver</th>
              <th>Driver Phone</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {vehicles.length === 0 ? (
              <tr><td colSpan="7" style={{ textAlign: "center", padding: "40px", color: "#999" }}>No vehicles yet</td></tr>
            ) : (
              vehicles.map((v) => (
                <tr key={v.id}>
                  <td><strong>{v.vehicle_number}</strong></td>
                  <td>{v.type || "-"}</td>
                  <td>{v.capacity || "-"}</td>
                  <td><span className={`badge ${statusClass(v.status)}`}>{v.status}</span></td>
                  <td>{v.driver_name || "-"}</td>
                  <td>{v.driver_phone || "-"}</td>
                  <td>
                    <div className="btn-group">
                      <button className="btn btn-sm btn-secondary" onClick={() => handleEdit(v)}>Edit</button>
                      <button className="btn btn-sm btn-danger" onClick={() => handleDelete(v.id)}>Delete</button>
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
            <h2>{editing ? "Edit Vehicle" : "New Vehicle"}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Vehicle Number</label>
                <input required value={form.vehicle_number} onChange={(e) => setForm({ ...form, vehicle_number: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Type</label>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                  <option value="">Select type</option>
                  <option>Truck</option>
                  <option>Van</option>
                  <option>Trailer</option>
                  <option>Pickup</option>
                </select>
              </div>
              <div className="form-group">
                <label>Capacity (kg)</label>
                <input type="number" step="0.01" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Status</label>
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option>Available</option>
                  <option>On Trip</option>
                  <option>Maintenance</option>
                </select>
              </div>
              <div className="form-group">
                <label>Driver Name</label>
                <input value={form.driver_name} onChange={(e) => setForm({ ...form, driver_name: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Driver Phone</label>
                <input value={form.driver_phone} onChange={(e) => setForm({ ...form, driver_phone: e.target.value })} />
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
