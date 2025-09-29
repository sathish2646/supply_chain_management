// Payment.js
import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";


export default function Payment() {
  const navigate = useNavigate();
  const location = useLocation();
  const cost = location.state?.cost || 0; // amount from home page

  const [formData, setFormData] = useState({
    name: "",
    address: "",
    pincode: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.address || !formData.pincode) {
      alert("Please fill all required fields!");
      return;
    }
    alert(`Payment of ₹${cost} successful! Redirecting to map...`);
    navigate("/map");
  };

  return (
    <div className="payment-container">
      <h2>Checkout</h2>

      <div className="order-summary">
        <h3>Order Summary</h3>
        <p>
          <strong>Total Amount:</strong> ₹{cost}
        </p>
      </div>

      <form className="payment-form" onSubmit={handleSubmit}>
        <h3>Shipping Details</h3>
        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="Full Name"
          required
        />
        <input
          type="text"
          name="address"
          value={formData.address}
          onChange={handleChange}
          placeholder="Address"
          required
        />
        <input
          type="text"
          name="pincode"
          value={formData.pincode}
          onChange={handleChange}
          placeholder="Pincode"
          required
        />

        <button type="submit">Pay ₹{cost}</button>
      </form>
    </div>
  );
}
