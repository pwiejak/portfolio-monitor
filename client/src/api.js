const BASE = '/api';

export const getPortfolio = () =>
    fetch(`${BASE}/portfolio`).then(r => r.json());

export const addStock = (symbol, exchange) =>
    fetch(`${BASE}/portfolio`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ symbol, exchange })
    });

export const removeStock = (id) =>
    fetch(`${BASE}/portfolio/${id}`, { method: 'DELETE' });

export const getStockPrice = (symbol, exchange) =>
    fetch(`${BASE}/stock/${symbol}?exchange=${exchange}`).then(r => r.json());

export const getAlerts = () =>
    fetch(`${BASE}/alerts`).then(r => r.json());

export const createAlert = (payload) =>
    fetch(`${BASE}/alerts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });
