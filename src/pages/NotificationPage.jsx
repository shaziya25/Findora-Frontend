
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Bell,
    MessageCircle,
    Package,
    ShieldCheck,
    CheckCheck,
    Inbox
} from "lucide-react";
import API from "../services/api";
import "./NotificationPage.css";

function NotificationPage() {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const navigate = useNavigate();

    const fetchNotifications = async () => {
        try {
            const response = await API.get("/notifications");
            setNotifications(response.data);
            setError("");
        } catch (err) {
            console.error("Notification error:", err);
            setError("Could not load notifications. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNotifications();
    }, []);

    const unreadCount = notifications.filter(
        (notification) => !notification.read
    ).length;

    const markAllAsRead = async () => {
        try {
            await API.patch("/notifications/read-all");

            setNotifications((previous) =>
                previous.map((notification) => ({
                    ...notification,
                    read: true
                }))
            );

            window.dispatchEvent(
                new Event("notificationsUpdated")
            );
        } catch (err) {
            console.error("Could not mark notifications as read", err);
        }
    };

    const handleNotificationClick = async (notification) => {
        try {
            if (!notification.read) {
                await API.patch(
                    `/notifications/${notification.id}/read`
                );

                setNotifications((previous) =>
                    previous.map((item) =>
                        item.id === notification.id
                            ? { ...item, read: true }
                            : item
                    )
                );

                window.dispatchEvent(
                    new Event("notificationsUpdated")
                );
            }

            if (
                notification.type === "CHAT" &&
                notification.relatedConversationId
            ) {
                navigate(
                    `/messages?conversationId=${notification.relatedConversationId}`
                );
            } else if (notification.relatedItemId) {
                navigate("/browse");
            }
        } catch (err) {
            console.error("Notification action failed", err);
        }
    };

    const getIcon = (type) => {
        switch (type) {
            case "CHAT":
                return <MessageCircle size={20} />;

            case "ITEM_STATUS":
                return <Package size={20} />;

            case "HANDOVER":
                return <ShieldCheck size={20} />;

            default:
                return <Bell size={20} />;
        }
    };

    if (loading) {
        return (
            <div className="notification-loading">
                Loading notifications...
            </div>
        );
    }

    return (
        <div className="notification-page">
            <div className="notification-header">
                <div>
                    <span className="notification-eyebrow">
                        YOUR UPDATES
                    </span>

                    <h1>Notifications</h1>

                    <p>
                        Stay updated with your Findora activity.
                    </p>
                </div>

                {unreadCount > 0 && (
                    <button
                        className="mark-all-btn"
                        onClick={markAllAsRead}
                    >
                        <CheckCheck size={17} />
                        Mark all as read
                    </button>
                )}
            </div>

            {error && (
                <div className="notification-error">
                    {error}
                    <button onClick={fetchNotifications}>
                        Retry
                    </button>
                </div>
            )}

            <div className="notification-summary">
                <Bell size={19} />
                <span>
                    You have <strong>{unreadCount}</strong> unread
                    notification{unreadCount !== 1 ? "s" : ""}.
                </span>
            </div>

            <div className="notification-list">
                {notifications.length === 0 ? (
                    <div className="notification-empty">
                        <Inbox size={48} />
                        <h3>You're all caught up!</h3>
                        <p>
                            New messages and important updates
                            will appear here.
                        </p>
                    </div>
                ) : (
                    notifications.map((notification) => (
                        <button
                            key={notification.id}
                            className={`notification-card ${
                                !notification.read ? "unread" : ""
                            }`}
                            onClick={() =>
                                handleNotificationClick(notification)
                            }
                        >
                            <div className="notification-icon">
                                {getIcon(notification.type)}
                            </div>

                            <div className="notification-content">
                                <h3>{notification.title}</h3>

                                <p>{notification.message}</p>

                                <span>
                                    {notification.createdAt
                                        ? new Date(
                                            notification.createdAt
                                        ).toLocaleString()
                                        : ""}
                                </span>
                            </div>

                            {!notification.read && (
                                <span className="unread-dot" />
                            )}
                        </button>
                    ))
                )}
            </div>
        </div>
    );
}

export default NotificationPage;
