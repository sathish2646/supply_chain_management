import React, { useState, useEffect } from "react";
import VendorManagement from "./component/VendorManagement";
import ShipmentTracking from "./component/ShipmentTracking";
import CostAnalysis from "./component/CostAnalysis";
import Optimization from "./component/Optimization";
import LiveDeliveryTracking from "./component/LiveDeliveryTracking";
import "./App.css";

export default function App() {
  const [vendors, setVendors] = useState([]);
  const [shipments, setShipments] = useState([]);
  const [costs, setCosts] = useState([]);

  const addVendor = (name) => setVendors((s) => [...s, name]);

  const removeVendor = (idx) => setVendors((s) => s.filter((_, i) => i !== idx));

  const addShipment = (shipment) => {
    setShipments([...shipments, shipment]);
  };

  const UpdateStatus = (id, newStatus) => {
  setShipments(
    shipments.map((s) =>
      s.id === id ? { ...s, status: newStatus } : s
    )
  );
};

const RemoveShipment = (id) => {
  setShipments(shipments.filter((s) => s.id !== id));
};

  const addCost = (c) => setCosts((s) => [...s, c]);

  const removeCost = (idx) => setCosts((s) => s.filter((_, i) => i !== idx));

  const setShipmentPosition = (pos) => {
    setShipments((s) => s.map((it, i) => (i === 0 ? { ...it, pos } : it)));
  };

    useEffect(() => {
    const timer = setInterval(() => {
      setShipments((prevShipments) =>
        prevShipments.map((s) => {
          if (s.remainingTime > 0 && s.status !== "Delivered") {
            const newTime = s.remainingTime - 1;
            return {
              ...s,
              remainingTime: newTime,
              status: newTime === 0 ? "Delivered" : s.status,
            };
          }
          return s;
        })
      );
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <>
    <div >
        <h1> Supply Chain Optimizer</h1>
      <div className="main-container">
        <VendorManagement vendors={vendors} onAddVendor={addVendor} onRemoveVendor={removeVendor} />
        <ShipmentTracking
          shipments={shipments}
          onAddShipment={addShipment}
          onUpdateStatus={UpdateStatus}
          onRemoveShipment={RemoveShipment}
        />
        <CostAnalysis costs={costs} onAddCost={addCost} onRemoveCost={removeCost} />
        <Optimization vendors={vendors} shipments={shipments} costs={costs} />
        
      </div>
      <LiveDeliveryTracking onSetShipmentPosition={setShipmentPosition} />
    </div>
    </>
  );
}
