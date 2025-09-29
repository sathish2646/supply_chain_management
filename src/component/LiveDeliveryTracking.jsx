import React, { useState, useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import axios from "axios";
import Confetti from "react-confetti";
import "leaflet/dist/leaflet.css";

// Truck icon
const truckIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/128/46/46046.png",
  iconSize: [40, 40],
  iconAnchor: [20, 40],
});

// Destination pulsing icon
const destIcon = new L.DivIcon({
  className: "pulse-marker",
  html: '<div class="pulse"></div>',
  iconSize: [20, 20],
});

const pulseStyle = `
.pulse {
  width: 20px;
  height: 20px;
  background: #ff3d00;
  border-radius: 50%;
  position: relative;
}
.pulse::after {
  content: '';
  position: absolute;
  width: 40px;
  height: 40px;
  border: 2px solid #ff3d00;
  border-radius: 50%;
  top: -10px;
  left: -10px;
  animation: pulse-ring 1.5s infinite;
}
@keyframes pulse-ring {
  0% { transform: scale(0.5); opacity: 0.8; }
  80% { transform: scale(1.5); opacity: 0; }
  100% { opacity: 0; }
}
`;

function formatETA(minutes) {
  const hrs = Math.floor(minutes / 60);
  const mins = Math.round(minutes % 60);
  if (hrs > 0) return `${hrs}h ${mins}m`;
  return `${mins}m`;
}

function LocationSetter({ addOrder }) {
  useMapEvents({
    click(e) {
      addOrder([e.latlng.lat, e.latlng.lng]);
    },
  });
  return null;
}

export default function MultiDeliveryTracker() {
  const [deliveries, setDeliveries] = useState([]);
  const [address, setAddress] = useState("");

  const defaultDriverPos = [13.0827, 80.2707]; // Chennai

  const TRUCK_SPEED_KMH = 50; // average truck speed

  const addOrder = async (orderPos) => {
    if (!orderPos) return;

    try {
      const driverPos = defaultDriverPos;

      const url = `https://router.project-osrm.org/route/v1/driving/${driverPos[1]},${driverPos[0]};${orderPos[1]},${orderPos[0]}?overview=full&geometries=geojson`;
      const res = await axios.get(url);

      const coords = res.data.routes[0].geometry.coordinates.map((c) => [
        c[1],
        c[0],
      ]);
      const distKm = res.data.routes[0].distance / 1000; // total distance

      const totalTimeHr = distKm / TRUCK_SPEED_KMH; // time in hours
      const totalTimeMin = totalTimeHr * 60; // time in minutes

      const newDelivery = {
        id: Date.now(),
        driverPos,
        orderPos,
        route: coords,
        progress: 0,
        distance: distKm,
        totalDistance: distKm,
        eta: totalTimeMin,
        isComplete: false,
        status: "In Transit",
      };

      setDeliveries((prev) => [...prev, newDelivery]);
    } catch (err) {
      console.error("OSRM error:", err);
    }
  };

  const findAddress = async () => {
    if (!address) return alert("Enter address first");
    try {
      const res = await axios.get(
        "https://nominatim.openstreetmap.org/search",
        {
          params: { q: address, format: "json", limit: 1 },
        }
      );
      if (res.data.length > 0) {
        const { lat, lon } = res.data[0];
        addOrder([parseFloat(lat), parseFloat(lon)]);
      } else {
        alert("Address not found");
      }
    } catch (err) {
      console.error("Geocoding error:", err);
    }
  };

  const removeOrder = (id) => {
    setDeliveries((prev) => prev.filter((d) => d.id !== id));
  };

  useEffect(() => {
    const timers = deliveries.map((delivery) => {
      if (delivery.route.length < 2 || delivery.isComplete) return null;

      let i = delivery.progress;
      return setInterval(() => {
        setDeliveries((prev) =>
          prev.map((d) => {
            if (d.id === delivery.id) {
              if (i < d.route.length - 1) {
                i++;

                const progressRatio = i / d.route.length;
                const remainingDistance = (d.totalDistance * (1 - progressRatio)).toFixed(2);
                const remainingETA = ((remainingDistance / TRUCK_SPEED_KMH) * 60).toFixed(0); // minutes

                return {
                  ...d,
                  progress: i,
                  driverPos: d.route[i],
                  distance: remainingDistance,
                  eta: remainingETA,
                };
              } else {
                return {
                  ...d,
                  isComplete: true,
                  status: "Delivered",
                  distance: 0,
                  eta: 0,
                };
              }
            }
            return d;
          })
        );
      }, 1000);
    });

    return () => timers.forEach((t) => t && clearInterval(t));
  }, [deliveries]);

  return (
    <div className="leaflet-container" style={styles.card}>
      <style>{pulseStyle}</style>

      <h2 style={{ color: "#fff" }}>🚚 Multi-Delivery Tracking (Chennai)</h2>

      <div style={{ display: "flex", gap: "8px", marginBottom: "10px" }}>
        <input
          type="text"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Enter delivery address"
          style={styles.input}
        />
        <button onClick={findAddress} style={styles.button}>
          Add Delivery
        </button>
      </div>

      <ul style={styles.list}>
        {deliveries.map((d) => (
          <li key={d.id} style={{ marginBottom: "8px", color: "#fff" }}>
            <strong>Order #{d.id}</strong> — {d.status} | 🚩 ETA:{" "}
            {formatETA(d.eta)} | 📏 {d.distance} km{" "}
            {d.isComplete && " ✅"}
            <button
              style={styles.deleteBtn}
              onClick={() => removeOrder(d.id)}
            >
              ❌
            </button>
          </li>
        ))}
      </ul>

      <div style={{ height: 500, marginTop: 12 }}>
        <MapContainer
          center={defaultDriverPos}
          zoom={12}
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

          <LocationSetter addOrder={addOrder} />

          {deliveries.map((d) => (
            <React.Fragment key={d.id}>
              {d.route.length > 1 && (
                <Polyline
                  positions={d.route}
                  pathOptions={{ color: "blue", weight: 4 }}
                />
              )}
              <Marker position={d.driverPos} icon={truckIcon}>
                <Popup>
                  🚚 Order #{d.id} - {d.status}
                </Popup>
              </Marker>
              <Marker position={d.orderPos} icon={destIcon}>
                <Popup>🏠 Destination for Order #{d.id}</Popup>
              </Marker>
            </React.Fragment>
          ))}
        </MapContainer>
      </div>

      {deliveries.some((d) => d.isComplete) && <Confetti />}
    </div>
  );
}

const styles = {
  card: {
    border: "1px solid #ddd",
    borderRadius: "10px",
    padding: "16px",
    backgroundColor: "#1e3c72",
  },
  input: {
    flex: 1,
    padding: "8px",
    border: "1px solid #ccc",
    borderRadius: "4px",
    fontSize: "1em",
  },
  button: {
    padding: "8px 12px",
    backgroundColor: "#17a2b8",
    color: "white",
    borderRadius: "4px",
    cursor: "pointer",
    border: "none",
  },
  list: {
    listStyle: "none",
    padding: 0,
    margin: "10px 0",
  },
  deleteBtn: {
    background: "#dc3545",
    color: "white",
    border: "none",
    borderRadius: "4px",
    padding: "4px 8px",
    cursor: "pointer",
    fontSize: "0.9em",
    marginLeft: "8px",
  },
};
