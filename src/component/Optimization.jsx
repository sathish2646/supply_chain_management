import React from "react";

export default function Optimization({ vendors, shipments, costs }) {
  const totalCost = costs.reduce((s, c) => s + c.amount, 0);
  const delivered = shipments.filter((s) => s.status === "Delivered").length;
  const inTransit = shipments.filter((s) => s.status === "In Transit").length;

  return (
    <div className="optimization-container" >
      <h3>Optimization Insights</h3>
      <p>Vendors: {vendors.length}</p>
      <p>Shipments (In transit): {inTransit}</p>
      <p>Shipments (Delivered): {delivered}</p>
      <p>Total Cost: ${totalCost.toFixed(2)}</p>
    </div>
  );
}

