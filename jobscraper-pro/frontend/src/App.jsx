import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider, useAuth } from "./context/AuthContext";

import Login     from "./pages/Login";
import Register  from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import JobDetail from "./pages/JobDetail";
import Saved     from "./pages/Saved";
import Alerts    from "./pages/Alerts";
import Profile   from "./pages/Profile";
import Admin        from "./pages/Admin";
import AdminSources  from "./pages/AdminSources";
import { AdminLogs, AdminJobs } from "./pages/AdminPages";

// Protected route wrapper
function PrivateRoute({ children, adminOnly = false }) {
  const { user, token } = useAuth();
  if (!token || !user) return <Navigate to="/login" replace />;
  if (adminOnly && !user.is_admin) return <Navigate to="/dashboard" replace />;
  return children;
}

function AppRoutes() {
  const { token } = useAuth();

  return (
    <Routes>
      {/* Public */}
      <Route path="/login"    element={token ? <Navigate to="/dashboard" /> : <Login />} />
      <Route path="/register" element={token ? <Navigate to="/dashboard" /> : <Register />} />

      {/* Protected user routes */}
      <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
      <Route path="/job/:id"   element={<PrivateRoute><JobDetail /></PrivateRoute>} />
      <Route path="/saved"     element={<PrivateRoute><Saved /></PrivateRoute>} />
      <Route path="/alerts"    element={<PrivateRoute><Alerts /></PrivateRoute>} />
      <Route path="/profile"   element={<PrivateRoute><Profile /></PrivateRoute>} />

      {/* Admin routes */}
      <Route path="/admin"          element={<PrivateRoute adminOnly><Admin /></PrivateRoute>} />
      <Route path="/admin/sources"  element={<PrivateRoute adminOnly><AdminSources /></PrivateRoute>} />
      <Route path="/admin/logs"     element={<PrivateRoute adminOnly><AdminLogs /></PrivateRoute>} />
      <Route path="/admin/jobs"     element={<PrivateRoute adminOnly><AdminJobs /></PrivateRoute>} />

      {/* Default */}
      <Route path="*" element={<Navigate to={token ? "/dashboard" : "/login"} />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "#1e293b",
              color: "#e2e8f0",
              border: "1px solid #334155",
              borderRadius: "10px",
              fontSize: "13px",
            },
            success: { iconTheme: { primary: "#10b981", secondary: "#fff" } },
            error:   { iconTheme: { primary: "#ef4444", secondary: "#fff" } },
          }}
        />
      </BrowserRouter>
    </AuthProvider>
  );
}
