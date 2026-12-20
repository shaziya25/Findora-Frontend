
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Package } from "lucide-react";
import API from "../services/api";
import "./BrowseItems.css";

function BrowseItems() {
    const navigate = useNavigate();

    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [categoryFilter, setCategoryFilter] = useState("ALL");

    // Fetch items
    useEffect(() => {
        const fetchItems = async () => {
            setLoading(true);

            try {
                const response = searchTerm.trim()
                    ? await API.get(
                        `/lost-items/search?itemName=${encodeURIComponent(searchTerm)}`
                    )
                    : await API.get("/lost-items");

                setItems(response.data);
                setError("");
            } catch (err) {
                console.error("Error fetching items:", err);
                setError("Unable to load items. Please try again.");
            } finally {
                setLoading(false);
            }
        };

        fetchItems();
    }, [searchTerm]);

    // Start conversation with item owner
    const handleChatWithOwner = async (itemId) => {
        const token = localStorage.getItem("token");

        if (!token) {
            navigate("/login");
            return;
        }

        try {
            const response = await API.post("/chat/conversations", {
                itemId: itemId
            });

            navigate(`/messages?conversationId=${response.data.id}`);
        } catch (err) {
            console.error("Chat error:", err);

            if (err.response?.status === 401) {
                alert("Your session has expired. Please login again.");
                navigate("/login");
                return;
            }

            alert(
                err.response?.data?.message ||
                "Unable to start conversation. Please try again."
            );
        }
    };

    // Apply filters
    const filteredItems = items.filter((item) => {
        const matchesStatus =
            statusFilter === "ALL" ||
            item.status?.toUpperCase() === statusFilter;

        const matchesCategory =
            categoryFilter === "ALL" ||
            item.category?.toLowerCase() === categoryFilter.toLowerCase();

        return matchesStatus && matchesCategory;
    });

    if (loading) {
        return (
            <div className="browse-message">
                Loading items...
            </div>
        );
    }

    if (error) {
        return (
            <div className="browse-message browse-error">
                {error}
            </div>
        );
    }

    return (
        <div className="browse-container">

            {/* Header */}
            <div className="browse-header">
                <p className="browse-eyebrow">FINDORA COMMUNITY</p>
                <h1>Explore Lost & Found Items</h1>
                <p>
                    Browse items reported by your community and help reunite
                    people with their belongings.
                </p>
            </div>

            {/* Search and Filters */}
            <div className="browse-toolbar">

                <div className="search-container">
                    <Search size={20} />

                    <input
                        type="text"
                        placeholder="Search items by name..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />

                    {searchTerm && (
                        <button
                            className="browse-search-clear"
                            onClick={() => setSearchTerm("")}
                            aria-label="Clear search"
                        >
                            ×
                        </button>
                    )}
                </div>

                <div className="browse-filters">

                    <div className="filter-container">
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="ALL">All Items</option>
                            <option value="LOST">Lost Items</option>
                            <option value="FOUND">Found Items</option>
                        </select>
                    </div>

                    <div className="filter-container">
                        <select
                            value={categoryFilter}
                            onChange={(e) => setCategoryFilter(e.target.value)}
                        >
                            <option value="ALL">All Categories</option>
                            <option value="Electronics">Electronics</option>
                            <option value="Accessories">Accessories</option>
                            <option value="Documents">Documents</option>
                            <option value="Clothing">Clothing</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>

                </div>

                <div className="browse-results-count">
                    Showing <strong>{filteredItems.length}</strong> of{" "}
                    <strong>{items.length}</strong> items
                </div>

            </div>

            {/* Items */}
            {filteredItems.length === 0 ? (

                <div className="browse-empty">
                    <Package size={40} />
                    <h3>No matching items found</h3>
                    <p>Try changing your search or filters.</p>
                </div>

            ) : (

                <div className="items-grid">

                    {filteredItems.map((item) => {
                        const trackingStatus =
                            item.trackingStatus || "ACTIVE";

                        return (
                            <div className="item-card" key={item.id}>

                                {/* Image */}
                                {item.imageUrl ? (
                                    <img
                                        src={
                                            item.imageUrl.startsWith("http")
                                                ? item.imageUrl
                                                : `http://localhost:8080${item.imageUrl}`
                                        }
                                        alt={item.itemName}
                                        className="item-image"
                                        onError={(e) => {
                                            e.currentTarget.style.display = "none";
                                        }}
                                    />
                                ) : (
                                    <div className="no-image">
                                        <Package size={35} />
                                        <p>No image available</p>
                                    </div>
                                )}

                                <div className="item-card-content">

                                    {/* Lost / Found Status */}
                                    <span
                                        className={`status ${
                                            item.status?.toUpperCase() === "LOST"
                                                ? "status-lost"
                                                : "status-found"
                                        }`}
                                    >
                                        {item.status}
                                    </span>

                                    {/* Tracking Status */}
                                    <div className="tracking-status-display">
                                        <span>Item Progress</span>

                                        <span
                                            className={`tracking-badge ${trackingStatus.toLowerCase()}`}
                                        >
                                            {trackingStatus.replaceAll("_", " ")}
                                        </span>
                                    </div>

                                    {/* Item Details */}
                                    <h3>{item.itemName}</h3>

                                    <p className="item-description">
                                        {item.description}
                                    </p>

                                    <div className="item-information">
                                        <p>📂 Category: {item.category}</p>
                                        <p>📍 Location: {item.location}</p>
                                        <p>📅 Date: {item.dateLost}</p>
                                    </div>

                                    {/* Chat */}
                                    <button
                                        className="chat-owner-btn"
                                        onClick={() => handleChatWithOwner(item.id)}
                                    >
                                        💬 Chat with Owner
                                    </button>

                                </div>
                            </div>
                        );
                    })}

                </div>
            )}

        </div>
    );
}

export default BrowseItems;
