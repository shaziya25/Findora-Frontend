
import { useEffect, useState } from "react";
import API from "../services/api";
import "./MyReportedItems.css";

function MyReportedItems() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [editingId, setEditingId] = useState(null);
    const [editData, setEditData] = useState({});

    const fetchMyItems = async () => {
        try {
            const response = await API.get("/lost-items/my-items");
            setItems(response.data);
        } catch (err) {
            console.error(err);
            setError("Unable to load your reported items.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMyItems();
    }, []);

    const handleEdit = (item) => {
        setEditingId(item.id);
        setEditData({
            itemName: item.itemName,
            description: item.description,
            category: item.category,
            location: item.location,
            dateLost: item.dateLost,
            status: item.status
        });
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setEditData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleUpdate = async (id) => {
        try {
            await API.put(`/lost-items/${id}`, editData);

            alert("Item updated successfully!");
            setEditingId(null);
            fetchMyItems();
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.message || "Unable to update item.");
        }
    };


const handleTrackingStatusChange = async (id, status) => {
    try {
        await API.patch(
            `/lost-items/${id}/tracking-status`,
            null,
            { params: { status } }
        );

        setItems((prev) =>
            prev.map((item) =>
                item.id === id
                    ? { ...item, trackingStatus: status }
                    : item
            )
        );
    } catch (err) {
        console.error("Status update failed:", err);
        alert(err.response?.data?.message || "Unable to update status.");
    }
};


    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this post?"
        );

        if (!confirmed) return;

        try {
            await API.delete(`/lost-items/${id}`);

            setItems((prev) => prev.filter((item) => item.id !== id));
            alert("Post deleted successfully!");
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.message || "Unable to delete post.");
        }
    };

    if (loading) return <p>Loading your reports...</p>;
    if (error) return <p>{error}</p>;

    return (
        <div className="my-items-page">
            <h1>My Reported Items</h1>
            <p>Manage the items you have reported on Findora.</p>

            {items.length === 0 ? (
                <p>You haven't reported any items yet.</p>
            ) : (
                <div className="my-items-grid">
                    {items.map((item) => (
                        <div className="my-item-card" key={item.id}>
                            {item.imageUrl && (
                                <img
                                    src={item.imageUrl}
                                    alt={item.itemName}
                                />
                            )}

                            {editingId === item.id ? (
                                <div className="edit-item-form">
                                    <input
                                        name="itemName"
                                        value={editData.itemName}
                                        onChange={handleChange}
                                        placeholder="Item name"
                                    />

                                    <textarea
                                        name="description"
                                        value={editData.description}
                                        onChange={handleChange}
                                        placeholder="Description"
                                    />

                                    <input
                                        name="category"
                                        value={editData.category}
                                        onChange={handleChange}
                                        placeholder="Category"
                                    />

                                    <input
                                        name="location"
                                        value={editData.location}
                                        onChange={handleChange}
                                        placeholder="Location"
                                    />

                                    <label>Date Lost / Found</label>
                                    <input
                                        type="date"
                                        name="dateLost"
                                        value={editData.dateLost || ""}
                                        onChange={handleChange}
                                    />

                                    <select
                                        name="status"
                                        value={editData.status}
                                        onChange={handleChange}
                                    >
                                        <option value="LOST">LOST</option>
                                        <option value="FOUND">FOUND</option>
                                    </select>

                                    <button
                                        onClick={() => handleUpdate(item.id)}
                                    >
                                        Save Changes
                                    </button>

                                    <button
                                        className="cancel-edit-btn"
                                        onClick={() => setEditingId(null)}
                                    >
                                        Cancel
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <h3>{item.itemName}</h3>
                                    <p>{item.description}</p>
                                    <p>Category: {item.category}</p>
                                    <p>Location: {item.location}</p>
                                    <p>Status: {item.status}</p>
                                    <div className="tracking-status-display">
    <span>Item Progress</span>

    <span className={`tracking-badge ${(item.trackingStatus || "ACTIVE").toLowerCase()}`}>
        {(item.trackingStatus || "ACTIVE").replaceAll("_", " ")}
    </span>
</div>

<label>Update Item Journey</label>

<select
    value={item.trackingStatus || "ACTIVE"}
    onChange={(e) =>
        handleTrackingStatusChange(item.id, e.target.value)
    }
>
    <option value="ACTIVE">Active</option>
    <option value="REPORTED_TO_POLICE">Reported to Police</option>
    <option value="HANDED_OVER">Handed Over</option>
    <option value="RETURNED">Returned</option>
</select>


                                    <p>Date: {item.dateLost}</p>

                                    <div className="item-actions">
                                        <button
                                            onClick={() => handleEdit(item)}
                                        >
                                            Edit
                                        </button>

                                        <button
                                            className="delete-item-btn"
                                            onClick={() => handleDelete(item.id)}
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default MyReportedItems;
