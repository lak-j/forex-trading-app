import os
from flask import Flask, jsonify, request
from flask_cors import CORS
import random

app = Flask(__name__)
CORS(app)

portfolio = []

@app.route('/')
def home():
    return "Forex Backend Running"

# GET all trades
@app.route('/api/data', methods=['GET'])
def get_data():from flask import Flask, jsonify, request
from flask_cors import CORS # 1. Import CORS

app = Flask(__name__)
CORS(app) # 2. Enable CORS for all routes

@app.route('/api/trade', methods=['POST'])
def trade():
    data = request.json
    # Your logic for buy/sell here
    return jsonify({"status": "success", "message": f"{data['type']} order placed"})

    return jsonify(portfolio)

# POST trade
@app.route('/api/trade', methods=['POST'])
def trade():
    data = request.json

    pair = data.get("pair")
    amount = data.get("amount")
    trade_type = data.get("type")

    # simple profit logic
    profit = random.randint(-100, 100)

    new_trade = {
        "pair": pair,
        "amount": amount,
        "type": trade_type,
        "profit": profit
    }

    portfolio.append(new_trade)

    return jsonify({
        "message": "Trade executed",
        "portfolio": portfolio
    })

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)