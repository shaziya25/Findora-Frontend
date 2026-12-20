
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { logoutUser } from "../services/authService";
import "./Profile.css";

function Profile() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);

    useEffect(() => {
        const storedUser = localStorage.getItem("user");

        if (!storedUser) {
            navigate("/login");
            return;
        }

        setUser(JSON.parse(storedUser));
    }, [navigate]);

    const handleLogout = () => {
        logoutUser();
        navigate("/login");
    };

    if (!user) return null;

    const isAdmin = user.role?.toUpperCase() === "ADMIN";

    const initials = user.fullName
        .split(" ")
        .map((name) => name[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

    return (
        <div className="profile-page">
            <div className={`profile-card ${isAdmin ? "admin-profile-card" : ""}`}>

                <div className={`profile-avatar ${isAdmin ? "admin-avatar" : ""}`}>
                    {initials}
                </div>

                <h1>{user.fullName}</h1>

                {isAdmin ? (
                    <>
                        <div className="admin-profile-badge">
                            <ShieldCheck size={17} />
                            <span>ADMIN</span>
                        </div>
                        <p className="profile-subtitle">
                            Findora Platform Administrator
                        </p>
                    </>
                ) : (
                    <p className="profile-subtitle">Findora Member</p>
                )}

                <div className="profile-details">

                    <div className="profile-detail">
                        <label>Full Name</label>
                        <p>{user.fullName}</p>
                    </div>

                    <div className="profile-detail">
                        <label>Email Address</label>
                        <p>{user.email}</p>
                    </div>

                    <div className="profile-detail">
                        <label>User ID</label>
                        <p>#{user.id}</p>
                    </div>

                    <div className="profile-detail">
                        <label>Account Type</label>
                        <p>{isAdmin ? "Administrator" : "Standard Member"}</p>
                    </div>

                </div>

                {isAdmin && (
                    <Link to="/admin" className="admin-dashboard-link">
                        <ShieldCheck size={18} />
                        Admin Dashboard
                    </Link>
                )}

                <Link to="/my-reported-items" className="my-items-link">
                    My Reported Items
                </Link>

                <button
                    className="profile-logout"
                    onClick={handleLogout}
                >
                    Logout
                </button>

            </div>
        </div>
    );
}

export default Profile;
