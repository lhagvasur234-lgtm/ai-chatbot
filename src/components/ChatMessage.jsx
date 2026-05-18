import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

const BOT_AVATAR = (
  <div className="avatar bot-avatar">
    <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
      <path d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 0 1 7 7H4a7 7 0 0 1 7-7h1V5.73c-.6-.34-1-.99-1-1.73a2 2 0 0 1 2-2M7 14a1 1 0 0 0-1 1 1 1 0 0 0 1 1 1 1 0 0 0 1-1 1 1 0 0 0-1-1m10 0a1 1 0 0 0-1 1 1 1 0 0 0 1 1 1 1 0 0 0 1-1 1 1 0 0 0-1-1M4 21v-2a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v2H4z"/>
    </svg>
  </div>
)

const formatTime = (timestamp) => {
  const d = timestamp instanceof Date ? timestamp : new Date(timestamp)
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

export default function ChatMessage({ message }) {
  const { role, content, timestamp } = message
  const isUser = role === 'user'
  const isSystem = role === 'system'

  if (isSystem) {
    return (
      <div className="system-msg">
        <span>{content}</span>
      </div>
    )
  }

  return (
    <div className={`message-row ${isUser ? 'user' : 'bot'}`}>
      {!isUser && BOT_AVATAR}
      <div className="bubble-wrap">
        <div className={`bubble ${isUser ? 'bubble-user' : 'bubble-bot'}`}>
          {isUser ? (
            <p className="bubble-text">{content}</p>
          ) : (
            <div className="bubble-markdown">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
            </div>
          )}
        </div>
        <span className="msg-time">{formatTime(timestamp)}</span>
      </div>
      {isUser && (
        <div className="avatar user-avatar">
          <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
            <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z"/>
          </svg>
        </div>
      )}
    </div>
  )
}
