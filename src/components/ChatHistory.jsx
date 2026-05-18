export default function ChatHistory({ sessions, currentId, onLoad, onDelete }) {
  if (sessions.length === 0) {
    return <p className="no-history">No previous chats yet.</p>
  }

  const formatDate = (iso) => {
    const d = new Date(iso)
    const now = new Date()
    const diff = now - d
    if (diff < 86400000) return 'Today'
    if (diff < 172800000) return 'Yesterday'
    return d.toLocaleDateString([], { month: 'short', day: 'numeric' })
  }

  return (
    <ul className="history-list">
      {sessions.map((session) => (
        <li key={session.id} className={`history-item ${session.id === currentId ? 'active' : ''}`}>
          <button className="history-btn" onClick={() => onLoad(session)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
            </svg>
            <div className="history-text">
              <span className="history-title">{session.title}</span>
              <span className="history-date">{formatDate(session.updatedAt)}</span>
            </div>
          </button>
          <button
            className="delete-btn"
            onClick={(e) => { e.stopPropagation(); onDelete(session.id) }}
            title="Delete"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
              <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/>
            </svg>
          </button>
        </li>
      ))}
    </ul>
  )
}
