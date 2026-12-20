
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import API from "../services/api";
import "./ReportItem.css";

function ReportItem() {
    const navigate = useNavigate();

    const initialFormData = {
        itemName: "",
        description: "",
        category: "",
        location: "",
        dateLost: "",
        status: "LOST",
        valuableItem: false
    };

    const [formData, setFormData] = useState(initialFormData);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [selectedImage, setSelectedImage] = useState(null);
    const [imagePreview, setImagePreview] = useState("");

    // Handle normal form inputs
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        setFormData({
            ...formData,
            [name]: type === "checkbox" ? checked : value
        });
    };

    // Handle image selection
    const handleImageChange = (e) => {
        const file = e.target.files[0];

        if (file) {
            setSelectedImage(file);
            setImagePreview(URL.createObjectURL(file));
        }
    };

    // Handle form submission
    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);
        setMessage("");

        try {
            let imageUrl = "";

            // Step 1: Upload image
            if (selectedImage) {
                const imageData = new FormData();
                imageData.append("file", selectedImage);

                const uploadResponse = await API.post(
                    "/images/upload",
                    imageData,
                    {
                        headers: {
                            "Content-Type": "multipart/form-data"
                        }
                    }
                );

                imageUrl = uploadResponse.data;
            }

            // Step 2: Save item details
            const itemData = {
                ...formData,
                imageUrl: imageUrl
            };

            await API.post("/lost-items", itemData);

            setMessage("Item reported successfully!");

            setFormData(initialFormData);
            setSelectedImage(null);
            setImagePreview("");

            setTimeout(() => navigate("/browse"), 1000);

        } catch (error) {
            console.error(error);

            setMessage(
                error.response?.data?.message ||
                "Something went wrong. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="report-container">

            <div className="report-card">

                <h1>Report an Item</h1>

                <p className="report-subtitle">
                    Help your community reconnect with lost belongings.
                </p>

                <form className="report-form" onSubmit={handleSubmit}>

                    <input
                        type="text"
                        name="itemName"
                        placeholder="Item Name"
                        value={formData.itemName}
                        onChange={handleChange}
                        required
                    />

                    <textarea
                        name="description"
                        placeholder="Describe the item..."
                        value={formData.description}
                        onChange={handleChange}
                        required
                    />

                    <label>Upload Item Picture</label>

                    <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                    />

                    {imagePreview && (
                        <div>
                            <p>Image Preview:</p>

                            <img
                                src={imagePreview}
                                alt="Selected item"
                                style={{
                                    width: "180px",
                                    height: "180px",
                                    objectFit: "cover",
                                    borderRadius: "10px"
                                }}
                            />
                        </div>
                    )}

                    <input
                        type="text"
                        name="category"
                        placeholder="Category"
                        value={formData.category}
                        onChange={handleChange}
                        required
                    />

                    <input
                        type="text"
                        name="location"
                        placeholder="Location"
                        value={formData.location}
                        onChange={handleChange}
                        required
                    />

                    <label>Date Lost / Found</label>

                    <input
                        type="date"
                        name="dateLost"
                        value={formData.dateLost}
                        onChange={handleChange}
                        required
                    />

                    <label>Report Type</label>

                    <select
                        name="status"
                        value={formData.status}
                        onChange={handleChange}
                    >
                        <option value="LOST">I Lost Something</option>
                        <option value="FOUND">I Found Something</option>
                    </select>

                    {/* VALUABLE ITEM OPTION */}
                    <div className="valuable-item-option">

                        <label className="valuable-checkbox-label">

                            <input
                                type="checkbox"
                                name="valuableItem"
                                checked={formData.valuableItem}
                                onChange={handleChange}
                            />

                            <ShieldAlert size={21} />

                            <span>This is a valuable item</span>

                        </label>

                        <p>
                            Mark expensive or particularly important items
                            for special admin attention.
                        </p>

                    </div>

                    <button type="submit" disabled={loading}>
                        {loading ? "Submitting..." : "Submit Report"}
                    </button>

                    {message && (
                        <p className="report-message">{message}</p>
                    )}

                </form>
            </div>
        </div>
    );
}

export default ReportItem;
