# Blueprint for the Forex Trading App

## Overview

This document outlines the project structure, features, and future development plans for the Forex Trading App. The application consists of a React frontend and a Python backend.

## Current State

### Frontend

*   **Framework:** React
*   **Styling:** CSS
*   **Key Features:**
    *   Fetches and displays a list of recent forex trades in a styled table.

### Backend

*   **Framework:** Python with Flask
*   **Endpoints:**
    *   `/api/data`: Returns a list of mock forex trade data.

## Development History

1.  **Initial Setup:** Created the basic React frontend.
2.  **Backend Integration:**
    *   Created a `backend` directory with a Python Flask server.
    *   Added a `requirements.txt` file for Python dependencies.
    *   Updated `.idx/dev.nix` to install Python, dependencies, and run the backend server.
    *   Modified the React frontend to fetch data from the `/api/data` endpoint.
    *   Configured a proxy in `vite.config.js` to avoid CORS issues during development.
3.  **Display Trade Data:**
    *   Updated the backend to serve a list of mock forex trades.
    *   Modified the frontend to render the trade data in a table.
    *   Added CSS to style the table for better readability.

## Future Features and Integration Plan

### 1. Backend Connectivity & Real-time Simulation
*   **Persistent State:** Update the Flask backend to maintain an in-memory list of active trades that persists during the session.
*   **Profit/Loss Simulation:** Implement a background task or utility function in Flask to randomly fluctuate market prices, simulating real-time Profit/Loss (P/L) for open positions.
*   **API Expansion:**
    *   `POST /api/trade`: Execute a new buy or sell order.
    *   `GET /api/summary`: Retrieve account balance, total equity, and open P/L.

### 2. Trade Execution UI
*   **Action Panel:** Add a "Quick Trade" component with "Buy" and "Sell" buttons for major pairs (EUR/USD, GBP/USD).
*   **Execution Logic:** Connect buttons to the `POST /api/trade` endpoint to instantly add positions to the trade list.
*   **Visual Feedback:** Show loading states and success notifications upon order execution.

### 3. Dashboard Summary
*   **Account Metrics:** Display a top-bar dashboard showing:
    *   **Balance:** Initial capital.
    *   **Equity:** Balance + Floating P/L.
    *   **Open P/L:** Sum of all current trade gains/losses, color-coded (Green for profit, Red for loss).

### 4. UI/UX Improvements
*   **Dynamic Styling:** Highlight rows in the trade table based on real-time P/L performance.
*   **Responsive Design:** Ensure the dashboard and trade execution panels are mobile-friendly.
*   **Modern Components:** Replace basic HTML tables with card-based layouts or enhanced data grids.