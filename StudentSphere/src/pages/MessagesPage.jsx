import { useEffect, useMemo, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import Header from '../components/layout/Header'
import { getConversations, getConversationMessages, sendMessage } from '../utils/messageApi'
import { getMutualConnections } from '../utils/followApi'

function formatTime(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''

  return date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
}

function MessagesPage() {
  const location = useLocation()
  const [conversations, setConversations] = useState([])
  const [selectedConversationId, setSelectedConversationId] = useState('')
  const [threadMessages, setThreadMessages] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [draftMessage, setDraftMessage] = useState('')
  const [loadingList, setLoadingList] = useState(true)
  const [sendingMessage, setSendingMessage] = useState(false)
  const [error, setError] = useState('')

  const activeConversation = useMemo(
    () => conversations.find((conversation) => conversation.id === selectedConversationId) || null,
    [selectedConversationId]
  )

  const last24HourConversations = useMemo(() => {
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000)
    return conversations.filter((conversation) => {
      if (conversation.isNew) return true
      const convTime = new Date(conversation.time)
      return convTime >= oneDayAgo
    })
  }, [conversations])

  useEffect(() => {
    const queryParams = new URLSearchParams(location.search)
    const preferredUserId = queryParams.get('user')

    const loadConversations = async () => {
      try {
        setLoadingList(true)
        setError('')

        const [conversationResponse, mutualResponse] = await Promise.all([
          getConversations(searchQuery),
          getMutualConnections(searchQuery),
        ])

        const loadedConversations = (conversationResponse.data || []).map((conv) => {
          const userId = conv.userId?._id || conv.userId
          const userRole = conv.userId?.role
          return {
            ...conv,
            profilePath: userRole === 'mentor' ? `/mentor/${userId}` : `/profile/${userId}`,
          }
        })
        const mutualUsers = mutualResponse.data || []

        const conversationUserIds = new Set(loadedConversations.map((item) => item.userId?.toString()))

        const discoverable = mutualUsers
          .filter((user) => !conversationUserIds.has(user._id.toString()))
          .map((user) => ({
            id: `new-${user._id}`,
            userId: user._id,
            name: user.name,
            role: user.role === 'mentor' ? (user.primary_expertise || 'Mentor') : (user.college || 'Student'),
            avatar: user.profile_pic
              ? `/uploads/profilePics/${user.profile_pic}`
              : 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80',
            status: 'Available',
            lastMessage: 'Start a new conversation',
            time: '',
            profilePath: user.role === 'mentor' ? `/mentor/${user._id}` : `/profile/${user._id}`,
            isNew: true,
          }))

        const merged = [...loadedConversations, ...discoverable]
        setConversations(merged)

        if (!merged.length) {
          setSelectedConversationId('')
          setThreadMessages([])
          return
        }

        if (preferredUserId) {
          const preferredConversation = merged.find((item) => item.userId?.toString() === preferredUserId)
          if (preferredConversation) {
            setSelectedConversationId(preferredConversation.id)
            return
          }
        }

        setSelectedConversationId((current) => {
          if (current && merged.some((item) => item.id === current)) {
            return current
          }
          return merged[0].id
        })
      } catch (err) {
        setError(err.message || 'Failed to load conversations')
        setConversations([])
        setSelectedConversationId('')
        setThreadMessages([])
      } finally {
        setLoadingList(false)
      }
    }

    loadConversations()
  }, [location.search, searchQuery])

  useEffect(() => {
    const loadMessages = async () => {
      if (!activeConversation || activeConversation.isNew) {
        setThreadMessages([])
        return
      }

      try {
        const response = await getConversationMessages(activeConversation.id)
        setThreadMessages(response?.data?.messages || [])
      } catch (err) {
        setThreadMessages([])
      }
    }

    loadMessages()
  }, [activeConversation?.id, activeConversation?.isNew])

  const handleSendMessage = (event) => {
    event.preventDefault()
    if (!draftMessage.trim() || !activeConversation || sendingMessage) {
      return
    }

    const send = async () => {
      try {
        setSendingMessage(true)
        const response = await sendMessage({
          recipientId: activeConversation.userId,
          text: draftMessage,
        })

        setDraftMessage('')

        const sentMessage = response?.data?.message
        if (sentMessage) {
          setThreadMessages((current) => [...current, sentMessage])
        }

        const refreshed = await getConversations(searchQuery)
        setConversations(refreshed.data || [])

        if (response?.data?.conversationId) {
          setSelectedConversationId(response.data.conversationId)
        }
      } catch (err) {
        setError(err.message || 'Failed to send message')
      } finally {
        setSendingMessage(false)
      }
    }

    send()
  }

  return (
    <div className="messages-page min-vh-100 d-flex flex-column bg-body-tertiary">
      <Header variant="main" showSearch searchPlaceholder="Search ideas..." />

      <main className="messages-main flex-grow-1">
        <div className="messages-shell">
          <aside className="messages-list-panel border-end bg-white">
            <div className="messages-list-header d-flex justify-content-between align-items-center">
              <h1 className="h6 fw-bold mb-0">Messages</h1>
              <input
                type="search"
                className="form-control form-control-sm"
                placeholder="Search name"
                style={{ maxWidth: '160px' }}
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
              />
            </div>

            <div className="messages-list">
              {loadingList && (
                <div className="p-3 small text-secondary">Loading conversations...</div>
              )}
              {!loadingList && last24HourConversations.length === 0 && (
                <div className="p-3 small text-secondary">No chats from the last 24 hours.</div>
              )}
              {!loadingList && last24HourConversations.map((conversation) => {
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
                        <span className="message-list-time">{formatTime(conversation.time)}</span>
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
              {!activeConversation ? (
                <p className="small text-secondary mb-0">Select a conversation</p>
              ) : (
              <div className="d-flex align-items-center gap-2">
                <img src={activeConversation.avatar} alt={activeConversation.name} className="message-chat-avatar" />
                <div>
                  <p className="fw-semibold mb-0 small">{activeConversation.name}</p>
                  <p className="message-chat-status mb-0">{activeConversation.status}</p>
                </div>
              </div>
              )}

              {activeConversation && (
                <NavLink to={activeConversation.profilePath} className="btn btn-light border btn-sm px-3">
                  View Profile
                </NavLink>
              )}
            </div>

            <div className="messages-thread flex-grow-1">
              {!activeConversation && (
                <div className="p-3 text-secondary small">No conversation selected.</div>
              )}
              {activeConversation && threadMessages.length === 0 && (
                <div className="p-3 text-secondary small">No messages yet. Say hello.</div>
              )}
              {threadMessages.map((message) => (
                <article
                  key={message.id}
                  className={`message-bubble-row d-flex ${message.sender === 'me' ? 'justify-content-end' : 'justify-content-start'}`}
                >
                  <div className={`message-bubble ${message.sender === 'me' ? 'me' : 'them'}`}>
                    <p className="mb-1">{message.text}</p>
                    <span className="message-time">{formatTime(message.time)}</span>
                  </div>
                </article>
              ))}
            </div>

            <form onSubmit={handleSendMessage} className="messages-input-bar border-top bg-white">
              <div className="d-flex align-items-center gap-2">
                <input
                  className="form-control form-control-sm messages-input"
                  placeholder={activeConversation ? `Type a message to ${activeConversation.name}...` : 'Select a conversation to start messaging'}
                  value={draftMessage}
                  onChange={(event) => setDraftMessage(event.target.value)}
                  disabled={!activeConversation}
                />
                <button type="submit" className="btn btn-primary btn-sm rounded-circle input-side-btn" disabled={!activeConversation || sendingMessage}>
                  ➤
                </button>
              </div>
            </form>
            {error && <div className="px-3 pb-2 text-danger small">{error}</div>}
          </section>
        </div>
      </main>
    </div>
  )
}

export default MessagesPage
