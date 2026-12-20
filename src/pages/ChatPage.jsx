
import { useEffect, useRef, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Client } from "@stomp/stompjs";
import API from "../services/api";
import "./ChatPage.css";

function getCurrentUser() {
    try {
        const user = JSON.parse(localStorage.getItem("user") || "{}");

        return {
            id: user.id || user.userId,
            name: user.fullName || user.name ||
                localStorage.getItem("fullName")
        };
    } catch {
        return {
            id: null,
            name: localStorage.getItem("fullName")
        };
    }
}

function ChatPage() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const conversationId = searchParams.get("conversationId");

    const [conversations, setConversations] = useState([]);
    const [messages, setMessages] = useState([]);
    const [selectedConversation, setSelectedConversation] = useState(null);
    const [newMessage, setNewMessage] = useState("");
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState("");

    const stompClientRef = useRef(null);
    const messagesEndRef = useRef(null);

    const currentUser = getCurrentUser();

    // Check whether a message belongs to current user
    const isMyMessage = (message) => {
        return currentUser.id != null
            ? String(message.senderId) === String(currentUser.id)
            : message.senderName === currentUser.name;
    };

    // Refresh Navbar unread chat badge
    const updateUnreadCount = () => {
        window.dispatchEvent(new Event("chatUnreadUpdated"));
    };

    // Load conversations
    useEffect(() => {
        let active = true;

        const fetchConversations = async () => {
            try {
                const response = await API.get("/chat/conversations");

                if (!active) return;

                const data = response.data || [];
                setConversations(data);

                if (!conversationId && data.length > 0) {
                    navigate(
                        `/messages?conversationId=${data[0].id}`,
                        { replace: true }
                    );
                }
            } catch (err) {
                console.error("Error loading conversations:", err);
                if (active) {
                    setError("Unable to load conversations.");
                }
            } finally {
                if (active) setLoading(false);
            }
        };

        fetchConversations();

        return () => {
            active = false;
        };
    }, [conversationId, navigate]);

    // Select current conversation
    useEffect(() => {
        if (!conversationId) {
            setSelectedConversation(null);
            setMessages([]);
            return;
        }

        const conversation = conversations.find(
            c => String(c.id) === String(conversationId)
        );

        if (conversation) {
            setSelectedConversation(conversation);
        }
    }, [conversationId, conversations]);

    // Load messages, mark incoming messages as read,
    // and refresh read receipts periodically.
    useEffect(() => {
        if (!conversationId) return;

        let active = true;

        const fetchMessages = async () => {
            try {
                const response = await API.get(
                    `/chat/conversations/${conversationId}/messages`
                );

                if (active) {
                    setMessages(response.data || []);
                    updateUnreadCount();
                }
            } catch (err) {
                console.error("Error loading messages:", err);

                if (active) {
                    setError(
                        err.response?.data?.message ||
                        "Unable to load this conversation."
                    );
                }
            }
        };

        setMessages([]);
        setError("");

        fetchMessages();

        // Refresh read receipts while this chat is open
        const interval = setInterval(fetchMessages, 5000);

        return () => {
            active = false;
            clearInterval(interval);
        };
    }, [conversationId]);

    // Connect WebSocket
    useEffect(() => {
        if (!conversationId) return;

        const token = localStorage.getItem("token");

        if (!token) {
            navigate("/login");
            return;
        }

        const client = new Client({
            brokerURL: "ws://localhost:8080/ws",

            connectHeaders: {
                Authorization: `Bearer ${token}`
            },

            reconnectDelay: 5000,

            onConnect: () => {
                console.log("Connected to Findora chat!");

                client.subscribe(
                    `/topic/conversations/${conversationId}`,
                    async (message) => {
                        const receivedMessage = JSON.parse(message.body);

                        setMessages(previous => {
                            if (previous.some(
                                m => m.id === receivedMessage.id
                            )) {
                                return previous;
                            }

                            return [...previous, receivedMessage];
                        });

                        // If recipient is already viewing this chat,
                        // immediately mark the incoming message as read.
                        if (!isMyMessage(receivedMessage)) {
                            try {
                                const response = await API.get(
                                    `/chat/conversations/${conversationId}/messages`
                                );

                                setMessages(response.data || []);
                                updateUnreadCount();
                            } catch (err) {
                                console.error(
                                    "Unable to update read status:",
                                    err
                                );
                            }
                        }
                    }
                );
            },

            onStompError: (frame) => {
                console.error("STOMP error:", frame.headers, frame.body);
                setError("Chat connection failed. Please refresh the page.");
            },

            onWebSocketError: (event) => {
                console.error("WebSocket error:", event);
            }
        });

        stompClientRef.current = client;
        client.activate();

        return () => {
            client.deactivate();
            stompClientRef.current = null;
        };
    }, [conversationId, navigate]);

    // Scroll to latest message
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({
            behavior: "smooth"
        });
    }, [messages]);

    // Send message
    const handleSendMessage = () => {
        const content = newMessage.trim();
        const client = stompClientRef.current;

        if (!content || !conversationId || !client?.connected || sending) {
            return;
        }

        setSending(true);

        try {
            client.publish({
                destination: `/app/chat/${conversationId}/send`,
                body: JSON.stringify({ content })
            });

            setNewMessage("");
        } catch (err) {
            console.error("Message sending failed:", err);
            setError("Unable to send message.");
        } finally {
            setSending(false);
        }
    };

    const handleKeyDown = (event) => {
        if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            handleSendMessage();
        }
    };

    if (loading) {
        return <div className="chat-loading">Loading your chats...</div>;
    }

    return (
        <div className="chat-page">

            {/* LEFT SIDEBAR */}
            <aside className="chat-sidebar">

                <div className="chat-sidebar-header">
                    <h2>Messages</h2>
                    <p>Your Findora conversations</p>
                </div>

                {conversations.length === 0 ? (
                    <p className="no-conversations">
                        No conversations yet.
                    </p>
                ) : (
                    conversations.map(conversation => (
                        <div
                            key={conversation.id}
                            className={`conversation-card ${
                                String(conversation.id) === String(conversationId)
                                    ? "selected"
                                    : ""
                            }`}
                            onClick={() =>
                                navigate(
                                    `/messages?conversationId=${conversation.id}`
                                )
                            }
                        >
                            <div className="conversation-avatar">
                                {conversation.otherUserName?.charAt(0)?.toUpperCase() || "U"}
                            </div>

                            <div className="conversation-details">
                                <h4>{conversation.otherUserName}</h4>
                                <p>{conversation.itemName}</p>
                            </div>
                        </div>
                    ))
                )}
            </aside>

            {/* RIGHT CHAT WINDOW */}
            <main className="chat-main">

                {!conversationId ? (
                    <div className="chat-empty">
                        <h2>Welcome to Findora Chat</h2>
                        <p>Select a conversation to start messaging.</p>
                    </div>
                ) : (
                    <>
                        <header className="chat-header">
                            <button
                                className="back-button"
                                onClick={() => navigate("/browse")}
                            >
                                ←
                            </button>

                            <div>
                                <h3>
                                    {selectedConversation?.otherUserName ||
                                        "Conversation"}
                                </h3>

                                <p>
                                    {selectedConversation?.itemName ||
                                        "Findora item discussion"}
                                </p>
                            </div>
                        </header>

                        {error && (
                            <div className="chat-error">{error}</div>
                        )}

                        <section className="chat-messages">

                            {messages.length === 0 ? (
                                <div className="empty-messages">
                                    <h3>No messages yet!</h3>
                                    <p>Start the conversation 👋</p>
                                </div>
                            ) : (
                                messages.map((message, index) => {
                                    const isMine = isMyMessage(message);

                                    return (
                                        <div
                                            key={message.id || index}
                                            className={`message-row ${
                                                isMine
                                                    ? "my-message"
                                                    : "their-message"
                                            }`}
                                        >
                                            <div className="message-bubble">

                                                {!isMine && (
                                                    <small>
                                                        {message.senderName}
                                                    </small>
                                                )}

                                                <p>{message.content}</p>

                                                <span>
                                                    {message.sentAt
                                                        ? new Date(
                                                            message.sentAt
                                                        ).toLocaleTimeString([], {
                                                            hour: "2-digit",
                                                            minute: "2-digit"
                                                        })
                                                        : ""}

                                                    {isMine && (
                                                        <small className="message-read-status">
                                                            {" · "}
                                                            {message.read
                                                                ? "Read"
                                                                : "Sent"}
                                                        </small>
                                                    )}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })
                            )}

                            <div ref={messagesEndRef} />

                        </section>

                        <footer className="chat-input-area">
                            <textarea
                                value={newMessage}
                                onChange={e => setNewMessage(e.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder="Type your message..."
                                rows="1"
                                maxLength="2000"
                            />

                            <button
                                onClick={handleSendMessage}
                                disabled={!newMessage.trim() || sending}
                            >
                                Send
                            </button>
                        </footer>
                    </>
                )}
            </main>
        </div>
    );
}

export default ChatPage;
