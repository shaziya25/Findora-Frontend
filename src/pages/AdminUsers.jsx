
import { useEffect, useState } from "react";
import API from "../services/api";
import { Users, ShieldCheck, ShieldAlert, RefreshCw } from "lucide-react";
import "./AdminUsers.css";

function AdminUsers() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchUsers = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/admin/users");
            setUsers(response.data);
        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to load users."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const toggleUserStatus = async (user) => {
        const action = user.enabled ? "deactivate" : "activate";

        if (!window.confirm(`Are you sure you want to ${action} ${user.fullName}?`)) {
            return;
        }

        try {
            const response = await API.put(
                `/admin/users/${user.id}/status`,
                { enabled: !user.enabled }
            );

            setUsers(prev =>
                prev.map(u => u.id === user.id ? response.data : u)
            );

            alert(`User ${action}d successfully!`);
        } catch (err) {
            alert(
                err.response?.data?.message || "Failed to update user status."
            );
        }
    };

    return (
        <div className="admin-users-page">
            <div className="admin-users-header">
                <div>
                    <h1><Users size={28} /> Manage Users</h1>
                    <p>View and manage registered Findora users.</p>
                </div>

                <button onClick={fetchUsers} className="refresh-users-btn">
                    <RefreshCw size={17} /> Refresh
                </button>
            </div>

            <div className="users-summary">
                <div className="user-stat">
                    <Users />
                    <div>
                        <h2>{users.length}</h2>
                        <p>Total Users</p>
                    </div>
                </div>

                <div className="user-stat">
                    <ShieldCheck />
                    <div>
                        <h2>{users.filter(u => u.enabled).length}</h2>
                        <p>Active Accounts</p>
                    </div>
                </div>

                <div className="user-stat">
                    <ShieldAlert />
                    <div>
                        <h2>{users.filter(u => !u.enabled).length}</h2>
                        <p>Deactivated Accounts</p>
                    </div>
                </div>
            </div>

            {loading ? (
                <p className="users-message">Loading users...</p>
            ) : error ? (
                <p className="users-error">{error}</p>
            ) : users.length === 0 ? (
                <p className="users-message">No registered users found.</p>
            ) : (
                <div className="users-table-wrapper">
                    <table className="users-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Role</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {users.map(user => (
                                <tr key={user.id}>
                                    <td>{user.id}</td>
                                    <td>{user.fullName}</td>
                                    <td>{user.email}</td>
                                    <td>
                                        <span className={`role-badge ${user.role.toLowerCase()}`}>
                                            {user.role}
                                        </span>
                                    </td>
                                    <td>
                                        <span className={`account-status ${user.enabled ? "active" : "inactive"}`}>
                                            {user.enabled ? "Active" : "Deactivated"}
                                        </span>
                                    </td>
                                    <td>
                                        {user.role.toUpperCase() === "ADMIN" ? (
                                            <span className="protected-admin">Protected</span>
                                        ) : (
                                            <button
                                                className={`user-action-btn ${user.enabled ? "deactivate" : "activate"}`}
                                                onClick={() => toggleUserStatus(user)}
                                            >
                                                {user.enabled ? "Deactivate" : "Activate"}
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default AdminUsers;
