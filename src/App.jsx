import React, { useState, useEffect } from "react";

export default function App() {
  const [trades, setTrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [balance, setBalance] = useState(10000.0);
  const [equity, setEquity] = useState(10000.0);
  const [pair, setPair] = useState("EUR/USD");
  const [amount, setAmount] = useState(1000);
  const [submitting, setSubmitting] = useState(false);

  // Fallback to localhost if IDX_WORKSPACE_NAME is missing (browser environment)
  const workspaceName = import.meta.env?.VITE_IDX_WORKSPACE_NAME || "";
  const BASE_URL = workspaceName 
    ? `https://5000-${workspaceName}.idx.dev` 
    : "http://localhost:5000";

  const fetchTrades = async () => {
    try {
      const response = await fetch(`${BASE_URL}/api/data`);
      if (!response.ok) throw new Error("Network response was not ok");
      const data = await response.json();
      setTrades(data);
      
      // Calculate equity based on balance + total profit
      const totalProfit = data.reduce((acc, trade) => acc + (trade.profit || 0), 0);
      setEquity(10000.0 + totalProfit);
      
      setLoading(false);
    } catch (err) {
      console.error("Fetch error:", err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrades();
    const interval = setInterval(fetchTrades, 5000); // Poll every 5 seconds
    return () => clearInterval(interval);
  }, [BASE_URL]);

  const handleTrade = async (type) => {
    setSubmitting(true);
    try {
      const response = await fetch(`${BASE_URL}/api/trade`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pair, amount: Number(amount), type })
      });
      if (response.ok) {
        await fetchTrades();
      }
    } catch (err) {
      console.error("Trade error:", err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ backgroundColor: "#0f172a", minHeight: "100vh", display: "flex", justifyContent: "center", alignItems: "center", color: "#38bdf8" }}>
        <p style={{ fontSize: "1.5rem", fontWeight: "bold" }}>Initializing Terminal...</p>
      </div>
    );
  }

  const totalPL = equity - 10000.0;

  return (
    <div style={{
      padding: "20px",
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      backgroundColor: "#0f172a",
      color: "#f8fafc",
      minHeight: "100vh",
      width: "100%",
      boxSizing: "border-box"
    }}>
      {/* Header Dashboard */}
      <div style={{ 
        display: "grid", 
        gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", 
        gap: "20px", 
        marginBottom: "30px",
        background: "#1e293b",
        padding: "20px",
        borderRadius: "12px",
        boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)"
      }}>
        <div>
          <p style={{ color: "#94a3b8", fontSize: "0.8rem", textTransform: "uppercase" }}>Balance</p>
          <h2 style={{ margin: "5px 0", color: "#f8fafc" }}>${balance.toLocaleString()}</h2>
        </div>
        <div>
          <p style={{ color: "#94a3b8", fontSize: "0.8rem", textTransform: "uppercase" }}>Equity</p>
          <h2 style={{ margin: "5px 0", color: "#f8fafc" }}>${equity.toLocaleString()}</h2>
        </div>
        <div>
          <p style={{ color: "#94a3b8", fontSize: "0.8rem", textTransform: "uppercase" }}>Total P/L</p>
          <h2 style={{ margin: "5px 0", color: totalPL >= 0 ? "#22c55e" : "#ef4444" }}>
            {totalPL >= 0 ? "+" : ""}{totalPL.toFixed(2)}
          </h2>
        </div>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "20px" }}>
        {/* Trade Form */}
        <div style={{ 
          flex: "1", 
          minWidth: "300px", 
          background: "#1e293b", 
          padding: "25px", 
          borderRadius: "12px" 
        }}>
          <h3 style={{ marginTop: 0, marginBottom: "20px", borderBottom: "1px solid #334155", paddingBottom: "10px" }}>New Execution</h3>
          
          <div style={{ marginBottom: "20px" }}>
            <label style={{ display: "block", marginBottom: "8px", color: "#94a3b8" }}>Asset Pair</label>
            <select 
              value={pair} 
              onChange={(e) => setPair(e.target.value)}
              style={{ width: "100%", padding: "12px", borderRadius: "6px", border: "none", background: "#334155", color: "#fff" }}
            >
              <option>EUR/USD</option>
              <option>GBP/USD</option>
              <option>USD/JPY</option>
              <option>BTC/USD</option>
              <option>GOLD/USD</option>
            </select>
          </div>

          <div style={{ marginBottom: "25px" }}>
            <label style={{ display: "block", marginBottom: "8px", color: "#94a3b8" }}>Volume (Units)</label>
            <input 
              type="number" 
              value={amount} 
              onChange={(e) => setAmount(e.target.value)}
              style={{ width: "100%", padding: "12px", borderRadius: "6px", border: "none", background: "#334155", color: "#fff", boxSizing: "border-box" }}
            />
          </div>

          <div style={{ display: "flex", gap: "10px" }}>
            <button 
              disabled={submitting}
              onClick={() => handleTrade("Buy")}
              style={{ flex: 1, padding: "15px", borderRadius: "8px", border: "none", background: "#22c55e", color: "#fff", fontWeight: "bold", cursor: submitting ? "not-allowed" : "pointer", opacity: submitting ? 0.7 : 1 }}
            >
              BUY
            </button>
            <button 
              disabled={submitting}
              onClick={() => handleTrade("Sell")}
              style={{ flex: 1, padding: "15px", borderRadius: "8px", border: "none", background: "#ef4444", color: "#fff", fontWeight: "bold", cursor: submitting ? "not-allowed" : "pointer", opacity: submitting ? 0.7 : 1 }}
            >
              SELL
            </button>
          </div>
        </div>

        {/* Portfolio Table */}
        <div style={{ 
          flex: "2", 
          minWidth: "400px", 
          background: "#1e293b", 
          padding: "25px", 
          borderRadius: "12px" 
        }}>
          <h3 style={{ marginTop: 0, marginBottom: "20px", borderBottom: "1px solid #334155", paddingBottom: "10px" }}>Live Portfolio</h3>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
              <thead>
                <tr style={{ color: "#94a3b8", fontSize: "0.85rem" }}>
                  <th style={{ padding: "12px 8px" }}>PAIR</th>
                  <th style={{ padding: "12px 8px" }}>TYPE</th>
                  <th style={{ padding: "12px 8px" }}>VOLUME</th>
                  <th style={{ padding: "12px 8px", textAlign: "right" }}>P/L (USD)</th>
                </tr>
              </thead>
              <tbody>
                {trades.map((trade, index) => (
                  <tr key={index} style={{ borderTop: "1px solid #334155", animation: "fadeIn 0.5s ease-in" }}>
                    <td style={{ padding: "15px 8px", fontWeight: "bold" }}>{trade.pair}</td>
                    <td style={{ padding: "15px 8px" }}>
                      <span style={{ 
                        padding: "4px 8px", 
                        borderRadius: "4px", 
                        fontSize: "0.75rem",
                        backgroundColor: trade.type === "Buy" ? "rgba(34, 197, 94, 0.2)" : "rgba(239, 68, 68, 0.2)",
                        color: trade.type === "Buy" ? "#22c55e" : "#ef4444"
                      }}>
                        {trade.type}
                      </span>
                    </td>
                    <td style={{ padding: "15px 8px" }}>{trade.amount.toLocaleString()}</td>
                    <td style={{ 
                      padding: "15px 8px", 
                      textAlign: "right",
                      fontWeight: "bold",
                      color: (trade.profit || 0) >= 0 ? "#22c55e" : "#ef4444" 
                    }}>
                      {(trade.profit || 0).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {trades.length === 0 && (
              <p style={{ textAlign: "center", padding: "40px", color: "#64748b" }}>No active positions found.</p>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}