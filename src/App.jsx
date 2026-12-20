
import { Routes, Route } from "react-router-dom";
import MyReportedItems from "./pages/MyReportedItems";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import BrowseItems from "./pages/BrowseItems";
import ReportItem from "./pages/ReportItem";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Profile from "./pages/Profile";
import ProtectedRoute from "./components/ProtectedRoute";
import ChatPage from "./pages/ChatPage";
import NotificationPage from "./pages/NotificationPage";
import AdminDashboard from "./pages/AdminDashboard";
import AdminItems from "./pages/AdminItems";
import AdminUsers from "./pages/AdminUsers";


function App() {
    return (
        <>
            <Navbar />

            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/browse" element={<BrowseItems />} />
                <Route path="/report" element={<ReportItem />} />
                <Route path="/register" element={<Register />} />
                <Route path="/login" element={<Login />} />
                <Route
    path="/messages"
    element={
        <ProtectedRoute>
            <ChatPage />
        </ProtectedRoute>
    }
/>
                <Route
    path="/profile"
    element={
        <ProtectedRoute>
            <Profile />
        </ProtectedRoute>
    }
/>
<Route
    path="/notifications"
    element={
        <ProtectedRoute>
            <NotificationPage />
        </ProtectedRoute>
    }
/>
<Route
    path="/my-reported-items"
    element={
        <ProtectedRoute>
            <MyReportedItems />
        </ProtectedRoute>
    }
/>
<Route
    path="/admin"
    element={
        <ProtectedRoute>
            <AdminDashboard />
        </ProtectedRoute>
    }
/>
<Route
    path="/admin/items"
    element={
        <ProtectedRoute>
            <AdminItems />
        </ProtectedRoute>
    }
/>
<Route
    path="/admin/users"
    element={
        <ProtectedRoute>
            <AdminUsers />
        </ProtectedRoute>
    }
/>
</Routes>
        </>
    );
}

export default App;
