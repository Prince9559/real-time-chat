
import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  LogOut,
  Send,
  Users,
  MessageCircle,
  Hash,
  Circle,
  UserCircle,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import useSocket from "../../hooks/useSocket";

import "./Chat.css";

const Chat = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const token = localStorage.getItem("token");
  const { socket, isConnected } = useSocket(token);

  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  // Mobile sidebar open/close state
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const messagesEndRef = useRef(null);

  // Get user initial
  const getInitial = (name) => {
    return name?.charAt(0)?.toUpperCase() || "U";
  };

  // Format message time
  const formatTime = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Load previous messages from MongoDB
  useEffect(() => {
    const fetchMessages = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/messages");

        if (response.data.success) {
          setMessages(response.data.messages || []);
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Messages load nahi ho paaye. Please refresh karein."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();
  }, []);

  // Listen for real-time messages
  useEffect(() => {
    if (!socket) return;

    const handleReceiveMessage = (newMessage) => {
      setMessages((previousMessages) => {
        const alreadyExists = previousMessages.some(
          (message) => message._id === newMessage._id
        );

        if (alreadyExists) {
          return previousMessages;
        }

        return [...previousMessages, newMessage];
      });
    };

    socket.on("receiveMessage", handleReceiveMessage);

    return () => {
      socket.off("receiveMessage", handleReceiveMessage);
    };
  }, [socket]);

  // Scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  // Send message through Socket.IO
  const handleSendMessage = (event) => {
    event.preventDefault();

    const trimmedMessage = messageText.trim();

    if (
      !trimmedMessage ||
      !socket ||
      !isConnected ||
      sending
    ) {
      return;
    }

    setSending(true);
    setError("");

    socket.emit(
      "sendMessage",
      { text: trimmedMessage },
      (response) => {
        setSending(false);

        if (!response?.success) {
          setError(
            response?.message || "Message send nahi ho paaya."
          );
          return;
        }

        setMessageText("");
      }
    );
  };

  // Toggle mobile sidebar
  const handleSidebarToggle = () => {
    setIsSidebarOpen((previousState) => !previousState);
  };

  // Logout
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="chat-page">

      {/* TOP NAVBAR */}
      <header className="chat-navbar">

        <div className="chat-brand">
          <div className="chat-brand-icon">
            <MessageCircle size={22} />
          </div>

          <div>
            <h2>Connectly</h2>
            <span>Real-time group chat</span>
          </div>
        </div>

        <div className="chat-user-menu">

          <div className="chat-user-info">
            <div className="chat-user-avatar">
              {getInitial(user?.name)}
            </div>

            <div className="chat-user-details">
              <strong>{user?.name || "User"}</strong>
              <span>@{user?.username || "user"}</span>
            </div>
          </div>

          <button
            className="chat-logout-button"
            onClick={handleLogout}
            title="Logout"
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>

        </div>
      </header>

      {/* MAIN LAYOUT */}
      <main className="chat-main">

        {/* LEFT SIDEBAR */}
        <aside
          className={`chat-sidebar ${
            isSidebarOpen ? "sidebar-open" : ""
          }`}
        >

          <div className="sidebar-heading">
            <Users size={19} />
            <h3>Workspace</h3>
          </div>

          {/* ROOMS */}
          <div className="sidebar-section">

            <span className="sidebar-label">
              ROOMS
            </span>

            <div className="sidebar-room active">
              <Hash size={17} />
              <span>general</span>
            </div>

          </div>

          {/* MY ACCOUNT */}
          <div className="sidebar-section">

            <span className="sidebar-label">
              MY ACCOUNT
            </span>

            <div className="sidebar-user">

              <div className="sidebar-avatar">
                {getInitial(user?.name)}
              </div>

              <div className="sidebar-user-details">
                <strong>{user?.name || "User"}</strong>
                <span>Logged in</span>
              </div>

              <Circle
                size={9}
                fill={isConnected ? "#22b982" : "#e3a33e"}
                color={isConnected ? "#22b982" : "#e3a33e"}
              />

            </div>

          </div>

          {/* SIDEBAR FOOTER */}
          <div className="sidebar-bottom">
            <UserCircle size={16} />
            <span>Connectly Community</span>
          </div>

        </aside>

        {/* MOBILE SIDEBAR ARROW BUTTON */}
        <button
          type="button"
          className="sidebar-toggle"
          onClick={handleSidebarToggle}
          aria-label={isSidebarOpen ? "Close sidebar" : "Open sidebar"}
          aria-expanded={isSidebarOpen}
        >
          {isSidebarOpen ? "‹" : "›"}
        </button>

        {/* CHAT CONTAINER */}
        <section className="chat-container">

          {/* CHAT HEADER */}
          <div className="chat-room-header">

            <div className="chat-room-info">

              <div className="chat-room-icon">
                <Users size={22} />
              </div>

              <div>
                <h3>General Room</h3>
                <p>Everyone is welcome here</p>
              </div>

            </div>

            <div className="chat-connection">

              <span
                className={`connection-dot ${
                  isConnected ? "connected" : "disconnected"
                }`}
              />

              {isConnected ? "Connected" : "Connecting..."}

            </div>

          </div>

          {/* MESSAGES */}
          <div className="chat-messages">

            {loading ? (

              <div className="chat-state-message">
                Messages load ho rahe hain...
              </div>

            ) : messages.length === 0 ? (

              <div className="chat-empty-state">

                <div className="empty-chat-icon">
                  <MessageCircle size={30} />
                </div>

                <h3>No messages yet</h3>

                <p>
                  Conversation shuru karne ke liye
                  pehla message bhejein.
                </p>

              </div>

            ) : (

              messages.map((message) => {

                const senderId =
                  message.sender?._id || message.sender;

                const currentUserId =
                  user?._id || user?.id;

                const isOwnMessage =
                  String(senderId) === String(currentUserId);

                return (

                  <div
                    className={`message-row ${
                      isOwnMessage ? "own-message-row" : ""
                    }`}
                    key={message._id}
                  >

                    {!isOwnMessage && (

                      <div className="message-avatar">
                        {getInitial(message.sender?.name)}
                      </div>

                    )}

                    <div
                      className={`message-content ${
                        isOwnMessage
                          ? "own-message-content"
                          : ""
                      }`}
                    >

                      {!isOwnMessage && (

                        <span className="message-sender">
                          {message.sender?.name || "User"}
                        </span>

                      )}

                      <div
                        className={`message-bubble ${
                          isOwnMessage
                            ? "own-message-bubble"
                            : ""
                        }`}
                      >

                        <p>{message.text}</p>

                        <span className="message-time">
                          {formatTime(message.createdAt)}
                        </span>

                      </div>

                    </div>

                  </div>

                );
              })

            )}

            <div ref={messagesEndRef} />

          </div>

          {/* ERROR MESSAGE */}
          {error && (

            <div className="chat-error">
              {error}
            </div>

          )}

          {/* MESSAGE INPUT */}
          <form
            className="chat-input-area"
            onSubmit={handleSendMessage}
          >

            <input
              type="text"
              value={messageText}
              onChange={(event) =>
                setMessageText(event.target.value)
              }
              placeholder={
                isConnected
                  ? "Type your message..."
                  : "Connecting to chat server..."
              }
              maxLength={2000}
              disabled={!isConnected || sending}
            />

            <button
              type="submit"
              disabled={
                !messageText.trim() ||
                !isConnected ||
                sending
              }
              aria-label="Send message"
            >
              <Send size={19} />
            </button>

          </form>

          {/* CHAT FOOTER */}
          <div className="chat-footer">
            Messages are shared with everyone in the General Room.
          </div>

        </section>

      </main>

    </div>
  );
};

export default Chat;
