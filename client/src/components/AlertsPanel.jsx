export default function AlertsPanel({ alerts }) {
    return (
        <div className="alerts">
            <h2>🔔 Recent Alerts</h2>
            {alerts.length === 0 ? (
                <div className="loading">No alerts yet</div>
            ) : (
                alerts.map(alert => {
                    const timeString = new Date(alert.created_at).toLocaleTimeString();
                    const changeSign = alert.change_percent > 0 ? '+' : '';
                    return (
                        <div key={alert.id} className="alert-item">
                            <strong>{alert.symbol} ({alert.exchange})</strong> moved {changeSign}{alert.change_percent}%
                            {alert.price ? ` to $${alert.price}` : ''}
                            <div className="alert-time">{timeString}</div>
                        </div>
                    );
                })
            )}
        </div>
    );
}
