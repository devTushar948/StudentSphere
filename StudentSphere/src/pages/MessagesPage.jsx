import { useMemo, useState } from 'react'
import { NavLink } from 'react-router-dom'
import Header from '../components/layout/Header'

const conversations = [
  {
    id: 'dr-sarah-jenkins',
    name: 'Dr. Sarah Jenkins',
    role: 'Senior Research Mentor',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=120&q=80',
    status: 'Online now',
    lastMessage: "I've reviewed your draft and left comments.",
    time: '2m ago',
    profilePath: '/mentor/dr-sarah-jenkins',
    messages: [
      {
        id: 'm1',
        sender: 'them',
        text: "Hello! I've finished reviewing the second chapter of your thesis draft. You've made solid improvements.",
        time: '10:12 AM',
      },
      {
        id: 'm2',
        sender: 'me',
        text: 'Thanks, Dr. Jenkins. Do you think the statistical approach is correct?',
        time: '10:14 AM',
      },
      {
        id: 'm3',
        sender: 'them',
        text: 'ANOVA is correct for this dataset. Please also validate normality assumptions before final submission.',
        time: '10:16 AM',
      },
    ],
  },
  {
    id: 'prof-aris-thorne',
    name: 'Prof. Aris Thorne',
    role: 'Systems Mentor',
    avatar: 'https://images.unsplash.com/photo-1568602471122-7832951cc4c5?auto=format&fit=crop&w=120&q=80',
    status: 'Away',
    lastMessage: 'The seminar starts at 10 AM.',
    time: '10:45 AM',
    profilePath: '/mentor/marcus-chen',
    messages: [
      {
        id: 'm1',
        sender: 'them',
        text: 'Please join 10 minutes early so we can verify your setup.',
        time: 'Yesterday',
      },
      {
        id: 'm2',
        sender: 'me',
        text: 'Sure, I will be there early.',
        time: 'Yesterday',
      },
    ],
  },
  {
    id: 'mentor-mike',
    name: 'Mentor Mike',
    role: 'Career Mentor',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80',
    status: 'Offline',
    lastMessage: 'Keep up the great work.',
    time: 'Yesterday',
    profilePath: '/mentor/aisha-khan',
    messages: [
      {
        id: 'm1',
        sender: 'them',
        text: 'You are progressing well. Keep your portfolio updated weekly.',
        time: 'Yesterday',
      },
    ],
  },
]

function MessagesPage() {
  const [selectedConversationId, setSelectedConversationId] = useState(conversations[0].id)
  const [draftMessage, setDraftMessage] = useState('')

  const activeConversation = useMemo(
    () => conversations.find((conversation) => conversation.id === selectedConversationId) || conversations[0],
    [selectedConversationId]
  )

  const handleSendMessage = (event) => {
    event.preventDefault()
    if (!draftMessage.trim()) {
      return
    }

    setDraftMessage('')
    window.alert('Message sending can be connected to backend next.')
  }

  return (
    <div className="messages-page min-vh-100 d-flex flex-column bg-body-tertiary">
      <Header variant="main" showSearch searchPlaceholder="Search ideas..." />

      <main className="messages-main flex-grow-1">
        <div className="messages-shell">
          <aside className="messages-list-panel border-end bg-white">
            <div className="messages-list-header d-flex justify-content-between align-items-center">
              <h1 className="h6 fw-bold mb-0">Messages</h1>
              <button type="button" className="btn btn-sm btn-light border">✎</button>
            </div>

            <div className="messages-list">
              {conversations.map((conversation) => {
                const isActive = conversation.id === selectedConversationId

                return (
                  <button
                    key={conversation.id}
                    type="button"
                    className={`message-list-item text-start ${isActive ? 'active' : ''}`}
                    onClick={() => setSelectedConversationId(conversation.id)}
                  >
                    <img src={conversation.avatar} alt={conversation.name} className="message-list-avatar" />
                    <div className="message-list-content">
                      <div className="d-flex justify-content-between align-items-center gap-2">
                        <p className="fw-semibold mb-0 small">{conversation.name}</p>
                        <span className="message-list-time">{conversation.time}</span>
                      </div>
                      <p className="message-list-preview mb-0">{conversation.lastMessage}</p>
                    </div>
                  </button>
                )
              })}
            </div>
          </aside>

          <section className="messages-chat-panel d-flex flex-column bg-body-secondary">
            <div className="messages-chat-header d-flex justify-content-between align-items-center border-bottom bg-white">
              <div className="d-flex align-items-center gap-2">
                <img src={activeConversation.avatar} alt={activeConversation.name} className="message-chat-avatar" />
                <div>
                  <p className="fw-semibold mb-0 small">{activeConversation.name}</p>
                  <p className="message-chat-status mb-0">{activeConversation.status}</p>
                </div>
              </div>

              <NavLink to={activeConversation.profilePath} className="btn btn-light border btn-sm px-3">
                View Profile
              </NavLink>
            </div>

            <div className="messages-thread flex-grow-1">
              {activeConversation.messages.map((message) => (
                <article
                  key={message.id}
                  className={`message-bubble-row d-flex ${message.sender === 'me' ? 'justify-content-end' : 'justify-content-start'}`}
                >
                  <div className={`message-bubble ${message.sender === 'me' ? 'me' : 'them'}`}>
                    <p className="mb-1">{message.text}</p>
                    <span className="message-time">{message.time}</span>
                  </div>
                </article>
              ))}
            </div>

            <form onSubmit={handleSendMessage} className="messages-input-bar border-top bg-white">
              <div className="d-flex align-items-center gap-2">
                <button type="button" className="btn btn-sm btn-light border rounded-circle input-side-btn">+</button>
                <input
                  className="form-control form-control-sm messages-input"
                  placeholder={`Type a message to ${activeConversation.name}...`}
                  value={draftMessage}
                  onChange={(event) => setDraftMessage(event.target.value)}
                />
                <button type="submit" className="btn btn-primary btn-sm rounded-circle input-side-btn">➤</button>
              </div>
            </form>
          </section>
        </div>
      </main>
    </div>
  )
}

export default MessagesPage
