
import { useEffect, useState } from "react";
import API from "../services/api";
import {
    Package,
    Trash2,
    RefreshCw,
    Search,
    X,
    ShieldAlert
} from "lucide-react";
import "./AdminItems.css";

function AdminItems() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Search and filter states
    const [searchTerm, setSearchTerm] = useState("");
    const [typeFilter, setTypeFilter] = useState("ALL");
    const [trackingFilter, setTrackingFilter] = useState("ALL");

    const statuses = [
        "ACTIVE",
        "REPORTED_TO_POLICE",
        "HANDED_OVER",
        "RETURNED"
    ];

    const fetchItems = async () => {
        try {
            setLoading(true);

            const response = await API.get("/admin/items");

            setItems(response.data);
            setError("");
        } catch (err) {
            console.error(err);
            setError("Unable to load items.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchItems();
    }, []);

    const updateStatus = async (id, trackingStatus) => {
        try {
            await API.put(
                `/admin/items/${id}/tracking-status`,
                { trackingStatus }
            );

            setItems(prev =>
                prev.map(item =>
                    item.id === id
                        ? { ...item, trackingStatus }
                        : item
                )
            );
        } catch (err) {
            console.error(err);
            alert("Unable to update item status.");
        }
    };

    const deleteItem = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this item?"
        );

        if (!confirmed) return;

        try {
            await API.delete(`/admin/items/${id}`);

            setItems(prev => prev.filter(item => item.id !== id));
        } catch (err) {
            console.error(err);
            alert("Unable to delete item.");
        }
    };

    // Search and filter items
    const filteredItems = items.filter(item => {
        const search = searchTerm.trim().toLowerCase();

        const matchesSearch =
            !search ||
            [
                item.itemName,
                item.description,
                item.category,
                item.location,
                item.ownerName,
                item.ownerEmail
            ].some(value =>
                value?.toLowerCase().includes(search)
            );

        const matchesType =
            typeFilter === "ALL" ||
            item.status?.toUpperCase() === typeFilter;

        const matchesTracking =
            trackingFilter === "ALL" ||
            (item.trackingStatus || "ACTIVE").toUpperCase() === trackingFilter;

        return matchesSearch && matchesType && matchesTracking;
    });

    if (loading) {
        return (
            <p className="admin-items-message">
                Loading items...
            </p>
        );
    }

    if (error) {
        return (
            <div className="admin-items-message">
                <p className="admin-items-error">{error}</p>
                <button
                    className="admin-refresh-btn"
                    onClick={fetchItems}
                >
                    <RefreshCw size={17} />
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div className="admin-items-page">

            {/* Heading */}
            <div className="admin-items-heading">
                <div>
                    <p className="admin-eyebrow">
                        FINDORA ADMINISTRATION
                    </p>

                    <h1>Manage Items</h1>

                    <p>
                        Monitor, search and manage all reported items.
                    </p>
                </div>

                <button
                    className="admin-refresh-btn"
                    onClick={fetchItems}
                >
                    <RefreshCw size={17} />
                    Refresh
                </button>
            </div>

            {/* Summary */}
            <div className="admin-items-summary">
                <div className="admin-summary-icon">
                    <Package size={23} />
                </div>

                <div>
                    <span>Total Reported Items</span>
                    <strong>{items.length}</strong>
                </div>
            </div>

            {/* Search and Filters */}
            <div className="admin-items-toolbar">

                <div className="admin-search-box">
                    <Search size={19} />

                    <input
                        type="text"
                        placeholder="Search by item, category, location or owner..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />

                    {searchTerm && (
                        <button
                            type="button"
                            className="admin-search-clear"
                            onClick={() => setSearchTerm("")}
                            aria-label="Clear search"
                        >
                            <X size={18} />
                        </button>
                    )}
                </div>

                <div className="admin-filter-group">
                    <select
                        value={typeFilter}
                        onChange={e => setTypeFilter(e.target.value)}
                        aria-label="Filter by item type"
                    >
                        <option value="ALL">All Types</option>
                        <option value="LOST">Lost Items</option>
                        <option value="FOUND">Found Items</option>
                    </select>

                    <select
                        value={trackingFilter}
                        onChange={e => setTrackingFilter(e.target.value)}
                        aria-label="Filter by tracking status"
                    >
                        <option value="ALL">All Tracking Statuses</option>

                        {statuses.map(status => (
                            <option key={status} value={status}>
                                {status.replaceAll("_", " ")}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="admin-results-count">
                    Showing <strong>{filteredItems.length}</strong> of{" "}
                    <strong>{items.length}</strong> items
                </div>
            </div>

            {/* Items */}
            {items.length === 0 ? (
                <p className="admin-items-message">
                    No items have been reported yet.
                </p>
            ) : filteredItems.length === 0 ? (
                <div className="admin-no-results">
                    <Search size={35} />
                    <h3>No matching items found</h3>
                    <p>Try another search term or change your filters.</p>

                    <button
                        onClick={() => {
                            setSearchTerm("");
                            setTypeFilter("ALL");
                            setTrackingFilter("ALL");
                        }}
                    >
                        Clear all filters
                    </button>
                </div>
            ) : (
                <div className="admin-items-grid">
                    {filteredItems.map(item => (
                        <div className="admin-item-card" key={item.id}>

                            {item.imageUrl ? (
                                <img
                                    src={
                                        item.imageUrl.startsWith("http")
                                            ? item.imageUrl
                                            : `http://localhost:8080${item.imageUrl}`
                                    }
                                    alt={item.itemName}
                                    className="admin-item-image"
                                />
                            ) : (
                                <div className="admin-item-no-image">
                                    <Package size={35} />
                                    <span>No image available</span>
                                </div>
                            )}

                            <div className="admin-item-content">

                                <span className="admin-item-id">
                                    ITEM #{item.id}
                                </span>

                                <h2>{item.itemName}</h2>

                                {item.valuableItem && (
                                    <span className="valuable-badge">
                                        <ShieldAlert size={15} />
                                        Valuable Item
                                    </span>
                                )}

                                <p>{item.description}</p>

                                <div className="admin-item-details">
                                    <span>
                                        <strong>Category:</strong> {item.category}
                                    </span>

                                    <span>
                                        <strong>Location:</strong> {item.location}
                                    </span>

                                    <span>
                                        <strong>Type:</strong> {item.status}
                                    </span>

                                    <span>
                                        <strong>Owner:</strong> {item.ownerName || "Unknown"}
                                    </span>

                                    <span>
                                        <strong>Email:</strong> {item.ownerEmail || "Unavailable"}
                                    </span>
                                </div>

                                <label>Tracking Status</label>

                                <select
                                    className="admin-tracking-select"
                                    value={item.trackingStatus || "ACTIVE"}
                                    onChange={e =>
                                        updateStatus(item.id, e.target.value)
                                    }
                                >
                                    {statuses.map(status => (
                                        <option key={status} value={status}>
                                            {status.replaceAll("_", " ")}
                                        </option>
                                    ))}
                                </select>

                                <button
                                    className="admin-delete-btn"
                                    onClick={() => deleteItem(item.id)}
                                >
                                    <Trash2 size={17} />
                                    Delete Item
                                </button>

                            </div>
                        </div>
                    ))}
                </div>
            )}

        </div>
    );
}

export default AdminItems;
