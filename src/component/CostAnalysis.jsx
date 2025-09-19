import React, { useState } from "react";

export default function CostAnalysis({ costs, onAddCost, onRemoveCost }) {
  const [item, setItem] = useState("");
  const [amount, setAmount] = useState("");
  const total = costs.reduce((s, c) => s + c.amount, 0);

  return (
    <div className="cost-analysis-container">
      <h3>Cost Analysis</h3>
      <div className="cost-inputs"> 
        <input
          value={item}
          onChange={(e) => setItem(e.target.value)}
          placeholder="Cost item"
        />
        <input
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          type="number"
          placeholder="Amount"
        />
        <button
          onClick={() => {
            const a = parseFloat(amount);
            if (item.trim() && !Number.isNaN(a)) {
              onAddCost({ item: item.trim(), amount: a });
              setItem("");
              setAmount("");
            }
          }}
        >
          Add
        </button>
      </div>
      <ul className="cost-list">
        {costs.map((c, i) => (
          <li key={i} >
            {c.item}: ${c.amount.toFixed(2)}{" "}
            <button onClick={() => onRemoveCost(i)}>Remove</button>
          </li>
        ))}
      </ul>
      <div >
        <strong className="total-cost">Total: ${total.toFixed(2)}</strong>
      </div>
    </div>
  );
}

