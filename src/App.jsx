import { useState, useRef, useEffect } from 'react'
import { sendMessage } from './lib/gemini'
import ChatMessage from './components/ChatMessage'
import TypingIndicator from './components/TypingIndicator'
import ChatHistory from './components/ChatHistory'
import ApiKeyModal from './components/ApiKeyModal'
import './App.css'

const WELCOME_MESSAGE = {
  id: 'welcome',
  role: 'assistant',
  content: "Hi! I'm Gemini, your AI assistant. How can I help you today?",
  timestamp: new Date(),
}

function App() {
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('gemini_api_key') || '')
  const [showApiModal, setShowApiModal] = useState(false)
  const [sessions, setSessions] = useState(() => {
    try {
      const saved = localStorage.getItem('chat_sessions')
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })
  const [currentSessionId, setCurrentSessionId] = useState(null)
  const [messages, setMessages] = useState([WELCOME_MESSAGE])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [showSidebar, setShowSidebar] = useState(false)
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)
  const textareaRef = useRef(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isTyping])

  useEffect(() => {
    if (!apiKey) setShowApiModal(true)
  }, [])

  const saveSessions = (updatedSessions) => {
    setSessions(updatedSessions)
    localStorage.setItem('chat_sessions', JSON.stringify(updatedSessions))
  }

  const saveCurrentSession = (msgs, sessionId) => {
    if (msgs.length <= 1) return
    const userMessages = msgs.filter((m) => m.role === 'user')
    if (userMessages.length === 0) return

    const title = userMessages[0].content.slice(0, 50) + (userMessages[0].content.length > 50 ? '...' : '')
    const session = {
      id: sessionId || currentSessionId || Date.now().toString(),
      title,
      messages: msgs,
      updatedAt: new Date().toISOString(),
    }

    setSessions((prev) => {
      const existing = prev.findIndex((s) => s.id === session.id)
      const updated = existing >= 0
        ? prev.map((s) => (s.id === session.id ? session : s))
        : [session, ...prev]
      localStorage.setItem('chat_sessions', JSON.stringify(updated))
      return updated
    })

    return session.id
  }

  const handleSend = async () => {
    const text = input.trim()
    if (!text || isTyping) return
    if (!apiKey) { setShowApiModal(true); return }

    const userMsg = { id: Date.now().toString(), role: 'user', content: text, timestamp: new Date() }
    const newMessages = [...messages, userMsg]
    setMessages(newMessages)
    setInput('')
    resetTextareaHeight()
    setIsTyping(true)

    let sessionId = currentSessionId
    if (!sessionId) {
      sessionId = Date.now().toString()
      setCurrentSessionId(sessionId)
    }

    try {
      const history = newMessages
        .filter((m) => m.id !== 'welcome' && m.role !== 'system')
        .slice(0, -1)
        .map((m) => ({ role: m.role, content: m.content }))

      const reply = await sendMessage(apiKey, text, history)
      const assistantMsg = { id: (Date.now() + 1).toString(), role: 'assistant', content: reply, timestamp: new Date() }
      const finalMessages = [...newMessages, assistantMsg]
      setMessages(finalMessages)
      saveCurrentSession(finalMessages, sessionId)
    } catch (err) {
      const errMsg = {
        id: (Date.now() + 1).toString(),
        role: 'system',
        content: err.message?.includes('API key') ? 'Invalid API key. Please check your Gemini API key.' : `Error: ${err.message}`,
        timestamp: new Date(),
      }
      setMessages([...newMessages, errMsg])
    } finally {
      setIsTyping(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleInputChange = (e) => {
    setInput(e.target.value)
    const ta = e.target
    ta.style.height = 'auto'
    ta.style.height = Math.min(ta.scrollHeight, 160) + 'px'
  }

  const resetTextareaHeight = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }
  }

  const startNewChat = () => {
    if (messages.length > 1) saveCurrentSession(messages, currentSessionId)
    setMessages([WELCOME_MESSAGE])
    setCurrentSessionId(null)
    setInput('')
    setShowSidebar(false)
  }

  const loadSession = (session) => {
    if (messages.length > 1) saveCurrentSession(messages, currentSessionId)
    setMessages(session.messages)
    setCurrentSessionId(session.id)
    setShowSidebar(false)
  }

  const deleteSession = (sessionId) => {
    const updated = sessions.filter((s) => s.id !== sessionId)
    saveSessions(updated)
    if (currentSessionId === sessionId) {
      setMessages([WELCOME_MESSAGE])
      setCurrentSessionId(null)
    }
  }

  const handleApiKeySave = (key) => {
    localStorage.setItem('gemini_api_key', key)
    setApiKey(key)
    setShowApiModal(false)
  }

  return (
    <div className="app">
      {showApiModal && (
        <ApiKeyModal
          initialKey={apiKey}
          onSave={handleApiKeySave}
          onClose={() => apiKey && setShowApiModal(false)}
        />
      )}

      <aside className={`sidebar ${showSidebar ? 'open' : ''}`}>
        <div className="sidebar-header">
          <span className="sidebar-title">Chat History</span>
          <button className="icon-btn" onClick={() => setShowSidebar(false)} title="Close">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
        <button className="new-chat-btn" onClick={startNewChat}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          New Chat
        </button>
        <ChatHistory sessions={sessions} currentId={currentSessionId} onLoad={loadSession} onDelete={deleteSession} />
      </aside>

      {showSidebar && <div className="overlay" onClick={() => setShowSidebar(false)} />}

      <div className="main">
        <header className="topbar">
          <button className="icon-btn" onClick={() => setShowSidebar(true)} title="History">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
          </button>
          <div className="topbar-brand">
            <div className="brand-dot" />
            <span>Gemini Chat</span>
          </div>
          <div className="topbar-actions">
            <button className="icon-btn" onClick={startNewChat} title="New Chat">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            </button>
            <button className="icon-btn" onClick={() => setShowApiModal(true)} title="API Key">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg>
            </button>
          </div>
        </header>

        <div className="messages-area">
          {messages.map((msg) => (
            <ChatMessage key={msg.id} message={msg} />
          ))}
          {isTyping && <TypingIndicator />}
          <div ref={messagesEndRef} />
        </div>

        <div className="input-area">
          <div className="input-box">
            <textarea
              ref={textareaRef}
              rows={1}
              value={input}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              placeholder="Message Gemini..."
              className="chat-input"
              disabled={isTyping}
            />
            <button
              className={`send-btn ${input.trim() && !isTyping ? 'active' : ''}`}
              onClick={handleSend}
              disabled={!input.trim() || isTyping}
              title="Send"
            >
              <svg viewBox="0 0 24 24" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
            </button>
          </div>
          <p className="input-hint">Press Enter to send, Shift+Enter for new line</p>
        </div>
      </div>
    </div>
  )
}

export default App
