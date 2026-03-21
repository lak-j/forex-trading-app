
import json
from flask import Flask, jsonify, request
import random
import os

app = Flask(__name__)

PORTFOLIO_FILE = 'portfolio.json'

# Supported currency pairs and special assets with initial prices
CURRENCY_PAIRS = ["EUR/USD", "GBP/USD", "USD/JPY"]
SPECIAL_ASSETS = {
    "BTC/USD": 68500.0,
    "GOLD/USD": 2350.0,
}

def load_portfolio():
    """Load trades from a JSON file."""
    if os.path.exists(PORTFOLIO_FILE):
        with open(PORTFOLIO_FILE, 'r') as f:
            return json.load(f)
    return []

def save_portfolio(portfolio):
    """Save trades to a JSON file."""
    with open(PORTFOLIO_FILE, 'w') as f:
        json.dump(portfolio, f, indent=4)

portfolio = load_portfolio()

def get_live_price(pair):
    """Return live price, simulating fluctuation for special assets."""
    if pair in SPECIAL_ASSETS:
        # Simulate a more realistic price fluctuation for volatile assets
        change = random.uniform(-0.01, 0.01)
        SPECIAL_ASSETS[pair] *= (1 + change)
        return SPECIAL_ASSETS[pair]
    elif pair in CURRENCY_PAIRS:
        # Simulate simple FX fluctuation for demo
        return round(random.uniform(1.0, 1.6), 4)
    else:
        return None

@app.route('/')
def home():
    return "Forex Backend is running and trade data is being persisted."

@app.route('/api/data', methods=['GET'])
def get_data():
    """Return portfolio with live profit/loss."""
    live_portfolio = []
    for trade in portfolio:
        if trade["status"] == "open":
            current_price = get_live_price(trade["pair"]) or trade["entry_price"]
            
            if trade["type"] == "Buy":
                profit = (current_price - trade["entry_price"]) * trade["amount"]
            else:  # Sell
                profit = (trade["entry_price"] - current_price) * trade["amount"]

            live_trade = {
                **trade,
                "profit": round(profit, 2),
                "current_price": round(current_price, 4)
            }
            live_portfolio.append(live_trade)
    
    return jsonify(live_portfolio)

@app.route('/api/history', methods=['GET'])
def get_history():
    """Return closed trades."""
    closed_trades = [trade for trade in portfolio if trade['status'] == 'closed']
    return jsonify(closed_trades)

@app.route('/api/trade', methods=['POST'])
def trade():
    """Execute a trade and save it."""
    global portfolio
    data = request.json
    pair = data.get("pair")
    amount = data.get("amount")
    trade_type = data.get("type")

    if not all([pair, amount, trade_type]):
        return jsonify({"error": "Missing trade data"}), 400

    entry_price = get_live_price(pair)
    if entry_price is None:
        return jsonify({"error": f"Invalid or unsupported pair: {pair}"}), 400

    new_trade = {
        "id": len(portfolio) + 1,
        "pair": pair,
        "amount": float(amount),
        "type": trade_type,
        "entry_price": round(entry_price, 4),
        "status": "open"
    }
    portfolio.append(new_trade)
    save_portfolio(portfolio)
    
    return jsonify({"message": "Trade executed successfully", "trade": new_trade})

@app.route('/api/trade/close/<int:trade_id>', methods=['POST'])
def close_trade(trade_id):
    """Close an open trade."""
    global portfolio
    trade_to_close = None
    for trade in portfolio:
        if trade['id'] == trade_id and trade['status'] == 'open':
            trade_to_close = trade
            break

    if not trade_to_close:
        return jsonify({"error": "Trade not found or already closed"}), 404

    close_price = get_live_price(trade_to_close['pair'])
    if close_price is None:
        return jsonify({"error": "Could not get closing price"}), 500

    if trade_to_close['type'] == 'Buy':
        profit = (close_price - trade_to_close['entry_price']) * trade_to_close['amount']
    else: # Sell
        profit = (trade_to_close['entry_price'] - close_price) * trade_to_close['amount']

    trade_to_close['status'] = 'closed'
    trade_to_close['close_price'] = round(close_price, 4)
    trade_to_close['profit'] = round(profit, 2)

    save_portfolio(portfolio)

    return jsonify({"message": "Trade closed successfully", "trade": trade_to_close})

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
