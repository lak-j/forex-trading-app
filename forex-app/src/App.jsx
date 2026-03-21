
import { useState, useEffect, useCallback } from 'react';
import { FaChartLine, FaHistory, FaPlus, FaTimes } from 'react-icons/fa';
import './App.css';

function App() {
    const [trades, setTrades] = useState([]);
    const [history, setHistory] = useState([]);
    const [view, setView] = useState('open'); // 'open' or 'closed'
    const [error, setError] = useState(null);

    const fetchData = useCallback(async () => {
        try {
            const endpoint = view === 'open' ? '/api/data' : '/api/history';
            const response = await fetch(endpoint);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            if (view === 'open') {
                setTrades(data);
            } else {
                setHistory(data);
            }
        } catch (e) {
            setError(e.message);
        }
    }, [view]);

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 5000); // Refresh data every 5 seconds
        return () => clearInterval(interval);
    }, [fetchData]);

    const handleTrade = async (pair, type) => {
        try {
            const response = await fetch('/api/trade', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ pair, type, amount: 1000 }), // Example amount
            });
            if (!response.ok) {
                throw new Error('Trade execution failed');
            }
            await response.json();
            fetchData(); // Refresh data after trade
        } catch (e) {
            setError(e.message);
        }
    };

    const handleCloseTrade = async (tradeId) => {
        try {
            const response = await fetch(`/api/trade/close/${tradeId}`, {
                method: 'POST',
            });
            if (!response.ok) {
                throw new Error('Failed to close trade');
            }
            await response.json();
            fetchData(); // Refresh open trades

            // Manually trigger a refresh for history
            const historyResponse = await fetch('/api/history');
            const historyData = await historyResponse.json();
            setHistory(historyData);

        } catch (e) {
            setError(e.message);
        }
    };
    
    const renderTable = (data, isHistory) => (
        <table>
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Pair</th>
                    <th>Type</th>
                    <th>Amount</th>
                    <th>Entry Price</th>
                    {isHistory ? (
                        <>
                            <th>Close Price</th>
                            <th>Profit</th>
                        </>
                    ) : (
                        <>
                            <th>Current Price</th>
                            <th>Floating P/L</th>
                            <th>Action</th>
                        </>
                    )}
                </tr>
            </thead>
            <tbody>
                {data.map(trade => (
                    <tr key={trade.id} className={isHistory ? '' : (trade.profit >= 0 ? 'profit' : 'loss')}>
                        <td>{trade.id}</td>
                        <td>{trade.pair}</td>
                        <td>{trade.type}</td>
                        <td>{trade.amount}</td>
                        <td>{trade.entry_price}</td>
                        {isHistory ? (
                            <>
                                <td>{trade.close_price}</td>
                                <td className={trade.profit >= 0 ? 'profit' : 'loss'}>{trade.profit}</td>
                            </>
                        ) : (
                            <>
                                <td>{trade.current_price}</td>
                                <td>{trade.profit}</td>
                                <td>
                                    <button className="close-btn" onClick={() => handleCloseTrade(trade.id)}><FaTimes /> Close</button>
                                </td>
                            </>
                        )}
                    </tr>
                ))}
            </tbody>
        </table>
    );


    return (
        <div className="App">
            <header className="App-header">
                <h1><FaChartLine /> Forex Trading Dashboard</h1>
                {error && <p className="error">Error: {error}</p>}
            </header>
            
            <div className="control-panel">
                <div className="trade-actions">
                    <button onClick={() => handleTrade('EUR/USD', 'Buy')}><FaPlus /> Buy EUR/USD</button>
                    <button onClick={() => handleTrade('EUR/USD', 'Sell')}><FaPlus /> Sell EUR/USD</button>
                    <button onClick={() => handleTrade('BTC/USD', 'Buy')}><FaPlus /> Buy BTC/USD</button>
                </div>
            </div>

            <div className="tabs">
                <button className={view === 'open' ? 'active' : ''} onClick={() => setView('open')}><FaChartLine /> Open Trades</button>
                <button className={view === 'closed' ? 'active' : ''} onClick={() => setView('closed')}><FaHistory /> Trade History</button>
            </div>

            <div className="content">
                {view === 'open' ? renderTable(trades, false) : renderTable(history, true)}
            </div>
        </div>
    );
}

export default App;
