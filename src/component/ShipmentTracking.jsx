import React, { useState } from "react";

export default function ShipmentTracking({
  shipments,
  onAddShipment,
  onUpdateStatus,
  onRemoveShipment,
}) {
  const [name, setName] = useState("");

  return (
    <div className="shipment-tracking-container">
      <h3>📦 Shipment Tracking</h3>

      <div className="shipment-input">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Shipment label / order id"
        />
        <button
          onClick={() => {
            if (name.trim()) {
              onAddShipment({
                id: Date.now(),
                name: name.trim(),
                status: "In Transit",
              });
              setName("");
            }
          }}
        >
          Add
        </button>
      </div>

      <ul className="shipment-list">
        {shipments.map((s) => (
          <li key={s.id}>
            <strong>{s.name || `Order ${s.id}`}</strong> — {s.status}
            <button
              onClick={() =>
                onUpdateStatus(
                  s.id,
                  s.status === "Delivered" ? "In Transit" : "Delivered"
                )
              }
            >
              {s.status === "Delivered" ? "Mark In-Transit" : "Mark Delivered"}
            </button>
            <button onClick={() => onRemoveShipment(s.id)}>Remove</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
