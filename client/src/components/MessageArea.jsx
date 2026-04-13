export default function MessageArea({ messages }) {
    return (
        <div>
            {messages.map(msg => (
                <div key={msg.id} className={msg.type}>
                    {msg.text}
                </div>
            ))}
        </div>
    );
}
