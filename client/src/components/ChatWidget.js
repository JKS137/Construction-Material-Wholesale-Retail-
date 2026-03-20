import React, { useState, useEffect, useRef } from 'react';
import { FaComments, FaTimes, FaPaperPlane, FaHeadset } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import io from 'socket.io-client';

const ChatWidget = () => {
  const { user, isAuthenticated } = useAuth();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: 'Hello! Welcome to BuildMart support. How can I help you today?',
      sender: 'support',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [unreadCount, setUnreadCount] = useState(1);
  const [isConnected, setIsConnected] = useState(false);
  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (open && isAuthenticated) {
      try {
        socketRef.current = io('/', {
          auth: { token: localStorage.getItem('buildmart_token') },
          reconnectionAttempts: 3,
          timeout: 5000,
        });

        socketRef.current.on('connect', () => setIsConnected(true));
        socketRef.current.on('disconnect', () => setIsConnected(false));
        socketRef.current.on('connect_error', () => setIsConnected(false));

        socketRef.current.on('chat-message', (msg) => {
          setMessages((prev) => [
            ...prev,
            {
              id: Date.now(),
              text: msg.text,
              sender: 'support',
              time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            },
          ]);
          if (!open) setUnreadCount((c) => c + 1);
        });
      } catch {
        // Socket connection failed silently — chat works in offline mode
      }
    }

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, [open, isAuthenticated]);

  useEffect(() => {
    if (open) {
      setUnreadCount(0);
      scrollToBottom();
    }
  }, [open, messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSend = () => {
    const text = inputValue.trim();
    if (!text) return;

    const newMsg = {
      id: Date.now(),
      text,
      sender: 'user',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, newMsg]);
    setInputValue('');

    if (socketRef.current?.connected) {
      socketRef.current.emit('chat-message', {
        text,
        userId: user?._id,
        userName: user?.name,
      });
    } else {
      // Simulate auto-reply in offline mode
      setTimeout(() => {
        const replies = [
          'Thank you for your message! Our team will respond shortly.',
          'Got it! We typically respond within a few minutes during business hours.',
          'Our support team has been notified. We\'ll get back to you soon.',
          'Thanks for reaching out! Is there anything else I can help you with?',
        ];
        const reply = replies[Math.floor(Math.random() * replies.length)];
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now() + 1,
            text: reply,
            sender: 'support',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
      }, 1200);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="chat-widget">
      {open && (
        <div className="chat-panel">
          <div className="chat-header">
            <div className="chat-header-info">
              <div className="chat-avatar">
                <FaHeadset size={16} />
              </div>
              <div>
                <h4>BuildMart Support</h4>
                <p>{isConnected ? '● Online' : '● Available'}</p>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              style={{
                background: 'none',
                border: 'none',
                color: 'rgba(255,255,255,0.8)',
                cursor: 'pointer',
                padding: '4px',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <FaTimes size={16} />
            </button>
          </div>

          <div className="chat-body">
            {messages.map((msg) => (
              <div key={msg.id} style={{ alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start', maxWidth: '75%' }}>
                <div className={`chat-message ${msg.sender === 'user' ? 'outgoing' : 'incoming'}`}>
                  {msg.text}
                </div>
                <div
                  className="chat-message-time"
                  style={{
                    textAlign: msg.sender === 'user' ? 'right' : 'left',
                    fontSize: '10px',
                    color: '#95a5a6',
                    marginTop: '2px',
                  }}
                >
                  {msg.time}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <div className="chat-footer">
            <input
              type="text"
              className="chat-input"
              placeholder="Type your message..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
            />
            <button className="chat-send" onClick={handleSend} disabled={!inputValue.trim()}>
              <FaPaperPlane size={14} />
            </button>
          </div>
        </div>
      )}

      <button
        className="chat-fab"
        onClick={() => setOpen(!open)}
        aria-label="Open chat"
        style={{ position: 'relative' }}
      >
        {open ? <FaTimes size={22} /> : <FaComments size={22} />}
        {!open && unreadCount > 0 && (
          <span className="chat-unread-badge">{unreadCount}</span>
        )}
      </button>
    </div>
  );
};

export default ChatWidget;
