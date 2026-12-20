
import { useEffect, useState, useCallback } from "react";
import { Link, NavLink } from "react-router-dom";

import {
    Search,
    Plus,
    LogIn,
    UserPlus,
    UserCircle,
    MessageCircle,
    Bell,
    LayoutDashboard,
    Users,
    Package
} from "lucide-react";

import API from "../services/api";
import "./Navbar.css";

function getStoredUser() {
    try {
        return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
        return null;
    }
}

function Navbar() {
    const [user, setUser] = useState(getStoredUser);
    const [unreadMessages, setUnreadMessages] = useState(0);
    const [unreadNotifications, setUnreadNotifications] = useState(0);

    const isAdmin =
        user?.role?.toUpperCase() === "ADMIN" ||
        user?.roles?.includes("ADMIN");

    // Listen for login/logout changes
    useEffect(() => {
        const updateUser = () => {
            setUser(getStoredUser());
        };

        window.addEventListener("authChanged", updateUser);
        window.addEventListener("storage", updateUser);

        return () => {
            window.removeEventListener("authChanged", updateUser);
            window.removeEventListener("storage", updateUser);
        };
    }, []);

    // Fetch unread message and notification counts
    const fetchUnreadCounts = useCallback(async () => {
        if (!user) {
            setUnreadMessages(0);
            setUnreadNotifications(0);
            return;
        }

        try {
            const [messageResponse, notificationResponse] =
                await Promise.all([
                    API.get("/chat/unread-count"),
                    API.get("/notifications")
                ]);

            const messageData = messageResponse.data;

            const messageCount =
                typeof messageData === "number"
                    ? messageData
                    : messageData?.unreadCount ??
                      messageData?.count ??
                      0;

            const notifications = Array.isArray(
                notificationResponse.data
            )
                ? notificationResponse.data
                : [];

            const notificationCount = notifications.filter(
                notification => !notification.read
            ).length;

            setUnreadMessages(messageCount);
            setUnreadNotifications(notificationCount);

        } catch (error) {
            console.error("Unable to update navbar badges:", error);
        }
    }, [user]);

    useEffect(() => {
        if (!user) {
            setUnreadMessages(0);
            setUnreadNotifications(0);
            return;
        }

        fetchUnreadCounts();

        const interval = setInterval(fetchUnreadCounts, 5000);

        // Refresh immediately when messages or notifications change
        window.addEventListener(
            "chatUnreadUpdated",
            fetchUnreadCounts
        );

        window.addEventListener(
            "notificationsUpdated",
            fetchUnreadCounts
        );

        return () => {
            clearInterval(interval);

            window.removeEventListener(
                "chatUnreadUpdated",
                fetchUnreadCounts
            );

            window.removeEventListener(
                "notificationsUpdated",
                fetchUnreadCounts
            );
        };
    }, [user, fetchUnreadCounts]);

    const formatCount = (count) =>
        count > 99 ? "99+" : count;

    return (
        <nav className="navbar">

            <Link to="/" className="navbar-logo">
                <span>Find</span>Ora
            </Link>

            <div className="navbar-links">

                <NavLink to="/" end>
                    Home
                </NavLink>

                <NavLink to="/browse">
                    Browse Items
                </NavLink>

                <NavLink to="/browse" className="navbar-icon-link">
                    <Search size={17} />
                    Search
                </NavLink>

                {user && (
                    <NavLink to="/report" className="navbar-icon-link">
                        <Plus size={17} />
                        Report Item
                    </NavLink>
                )}

            </div>

            <div className="navbar-actions">

                {user ? (
                    <>
                        {/* MESSAGES */}
                        <NavLink
                            to="/messages"
                            className="navbar-action-link"
                            title="Messages"
                        >
                            <MessageCircle size={21} />

                            {unreadMessages > 0 && (
                                <span className="navbar-badge">
                                    {formatCount(unreadMessages)}
                                </span>
                            )}
                        </NavLink>

                        {/* NOTIFICATIONS */}
                        <NavLink
                            to="/notifications"
                            className="navbar-action-link"
                            title="Notifications"
                        >
                            <Bell size={21} />

                            {unreadNotifications > 0 && (
                                <span className="navbar-badge">
                                    {formatCount(unreadNotifications)}
                                </span>
                            )}
                        </NavLink>

                        {/* ADMIN LINKS */}
                        {isAdmin && (
                            <div className="admin-nav-links">

                                <NavLink to="/admin">
                                    <LayoutDashboard size={17} />
                                    Dashboard
                                </NavLink>

                                <NavLink to="/admin/items">
                                    <Package size={17} />
                                    Manage Items
                                </NavLink>

                                <NavLink to="/admin/users">
                                    <Users size={17} />
                                    Manage Users
                                </NavLink>

                            </div>
                        )}

                        {/* PROFILE */}
                        <NavLink
                            to="/profile"
                            className="navbar-profile-link"
                        >
                            <UserCircle size={21} />
                            Profile
                        </NavLink>
                    </>
                ) : (
                    <>
                        <Link to="/login" className="navbar-login">
                            <LogIn size={17} />
                            Login
                        </Link>

                        <Link to="/register" className="navbar-register">
                            <UserPlus size={17} />
                            Register
                        </Link>
                    </>
                )}

            </div>
        </nav>
    );
}

export default Navbar;
