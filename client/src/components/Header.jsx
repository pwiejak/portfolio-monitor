export default function Header({ connected }) {
    return (
        <div className="header">
            <h1>📊 Portfolio Monitor</h1>
            <p className="subtitle">
                <span className={`status-indicator ${connected ? 'connected' : 'disconnected'}`} />
                <span>{connected ? 'Connected to server' : 'Disconnected from server'}</span>
            </p>
        </div>
    );
}
