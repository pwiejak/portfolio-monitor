import { useState } from 'react';

export default function AddStockForm({ threshold, onThresholdChange, onAdd }) {
    const [symbol, setSymbol] = useState('');
    const [exchange, setExchange] = useState('US');
    const [loading, setLoading] = useState(false);

    async function handleAdd() {
        if (!symbol.trim()) return;
        setLoading(true);
        await onAdd(symbol.trim().toUpperCase(), exchange);
        setSymbol('');
        setLoading(false);
    }

    function handleKeyDown(e) {
        if (e.key === 'Enter') handleAdd();
    }

    return (
        <div className="controls">
            <div className="input-group">
                <input
                    type="text"
                    placeholder="Enter ticker symbol (e.g., AAPL, PKN)"
                    value={symbol}
                    onChange={e => setSymbol(e.target.value)}
                    onKeyDown={handleKeyDown}
                />
                <select value={exchange} onChange={e => setExchange(e.target.value)}>
                    <option value="US">US (NASDAQ/NYSE)</option>
                    <option value="GPW">Polish GPW</option>
                </select>
                <button onClick={handleAdd} disabled={loading}>
                    {loading ? 'Adding...' : 'Add Stock'}
                </button>
            </div>
            <div className="alert-threshold">
                <label>Alert me when change exceeds:</label>
                <input
                    type="number"
                    value={threshold}
                    min="0.1"
                    step="0.1"
                    onChange={e => onThresholdChange(parseFloat(e.target.value))}
                />
                <span>%</span>
            </div>
        </div>
    );
}
