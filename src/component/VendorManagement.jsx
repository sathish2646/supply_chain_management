import React, { useState } from "react";

export default function VendorManagement({ vendors, onAddVendor, onRemoveVendor }) {
  const [name, setName] = useState("");

  return (
    <div className="vendor-management-container">
      <h3>Vendor Management</h3>
      <div className="vendor-input" >
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Vendor name"
        />
        <button
          onClick={() => {
            if (name.trim()) {
              onAddVendor(name.trim());
              setName("");
            }
          }}
        >
          Add
        </button>
      </div>
      <ol className="vendor-list">
        {vendors.map((v, i) => (
          <li key={i} >
            {v} <button onClick={() => onRemoveVendor(i)}>Remove</button>
          </li>
        ))}
      </ol>
    </div>
  );
}
