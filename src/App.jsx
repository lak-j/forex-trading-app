import React, { useState, useEffect } from "react";

export default function App() {
  const [trades, setTrades] = useState([]);
  const [balance, setBalance] = useState(10000);
  const [equity, setEquity] = useState(10000);
  const [pair, setPair] = useState("EUR/USD");
  const [amount, setAmount] = useState(100);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // IDX backend URL
  const workspaceName = import.meta.env.VITE_IDX_WORKSPACE_NAME;
  const BASE_URL = workspaceName
    ? `https://5000-${workspaceName}.idx.dev`
    : "http://127.0.0.1:5000";

  const fetchTrades = async () => {
    try {
      const res = await fetch(`${BASE_URL}/api/data`);
      const data = await res.json();
      setTrades(data);

      const totalProfit = data.reduce((acc, t) => acc + (t.profit || 0), 0);
      setEquity(balance + totalProfit);
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrades();
    const interval = setInterval(fetchTrades, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleTrade = async (type) => {
    if (!amount) return alert("Enter amount");
    setSubmitting(true);
    try {
      const res = await fetch(`${BASE_URL}/api/trade`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pair, amount: Number(amount), type }),
      });
      if (!res.ok) throw new Error(await res.text());
      fetchTrades();
    } catch (err) {
      alert("Trade failed: " + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const totalPL = equity - balance;

  if (loading) return <h2 style={{ color: "#38bdf8" }}>Loading...</h2>;

  return (
    <div style={{ padding: 20, background: "#0f172a", minHeight: "100vh", color: "#f8fafc" }}>
      <h1>Forex Terminal</h1>
      <div>
        <p>Balance: ${balance}</p>
        <p>Equity: ${equity.toFixed(2)}</p>
        <p>Total P/L: <span style={{ color: totalPL >= 0 ? "green" : "red" }}>{totalPL.toFixed(2)}</span></p>
      </div>

      <div>
        <select value={pair} onChange={(e) => setPair(e.target.value)}>
          <option>EUR/USD</option>
          <option>GBP/USD</option>
          <option>USD/JPY</option>
          <option>BTC/USD</option>
          <option>GOLD/USD</option>
        </select>
        <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} />
        <button disabled={submitting} onClick={() => handleTrade("Buy")}>BUY</button>
        <button disabled={submitting} onClick={() => handleTrade("Sell")}>SELL</button>
      </div>

      <h2>Portfolio</h2>
      <table>
        <thead>
          <tr>
            <th>PAIR</th>
            <th>TYPE</th>
            <th>AMOUNT</th>
            <th>P/L</th>
          </tr>
        </thead>
        <tbody>
          {trades.map((t) => (
            <tr key={t.id}>
              <td>{t.pair}</td>
              <td>{t.type}</td>
              <td>{t.amount}</td>
              <td style={{ color: t.profit >= 0 ? "green" : "red" }}>{t.profit}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}