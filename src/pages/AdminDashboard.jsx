
import { useEffect, useState } from "react";
import API from "../services/api";
import {
    Users,
    Package,
    Search,
    ShieldCheck,
    Handshake,
    RotateCcw
} from "lucide-react";
import "./AdminDashboard.css";

function AdminDashboard() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await API.get("/admin/dashboard");
                setStats(response.data);
            } catch (err) {
                console.error("Dashboard error:", err);
                setError("Unable to load dashboard statistics.");
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    if (loading) return <p className="admin-loading">Loading dashboard...</p>;
    if (error) return <p className="admin-error">{error}</p>;

    const cards = [
        { title: "Total Users", value: stats.totalUsers, icon: Users },
        { title: "Total Items", value: stats.totalItems, icon: Package },
        { title: "Lost Items", value: stats.lostItems, icon: Search },
        { title: "Found Items", value: stats.foundItems, icon: Package },
        { title: "Reported to Police", value: stats.reportedToPolice, icon: ShieldCheck },
        { title: "Handed Over", value: stats.handedOver, icon: Handshake },
        { title: "Returned Items", value: stats.returnedItems, icon: RotateCcw }
    ];

    return (
        <div className="admin-dashboard">
            <div className="admin-heading">
                <div>
                    <p className="admin-eyebrow">FINDORA ADMINISTRATION</p>
                    <h1>Admin Dashboard</h1>
                    <p>Monitor and manage the Findora platform.</p>
                </div>
            </div>

            <div className="admin-stats-grid">
                {cards.map((card) => {
                    const Icon = card.icon;

                    return (
                        <div className="admin-stat-card" key={card.title}>
                            <div className="admin-stat-icon">
                                <Icon size={23} />
                            </div>
                            <div>
                                <p>{card.title}</p>
                                <h2>{card.value}</h2>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="admin-welcome">
                <h2>Welcome to Findora Admin</h2>
                <p>
                    Use this dashboard to monitor reported items,
                    manage users, and oversee lost-and-found activities.
                </p>
            </div>
        </div>
    );
}

export default AdminDashboard;
