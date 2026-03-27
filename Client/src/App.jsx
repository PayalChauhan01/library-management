import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import TransactionsPage from "./pages/TransactionsPage";
import ReportsPage from "./pages/ReportsPage";
import MaintenancePage from "./pages/MaintenancePage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login/user" replace />} />
      <Route path="/login/:role" element={<LoginPage />} />
      <Route
        path="/admin"
        element={
          <ProtectedRoute roles={["admin"]}>
            <DashboardPage role="admin" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/user"
        element={
          <ProtectedRoute roles={["user", "admin"]}>
            <DashboardPage role="user" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/transactions"
        element={
          <ProtectedRoute roles={["user", "admin"]}>
            <TransactionsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/reports"
        element={
          <ProtectedRoute roles={["user", "admin"]}>
            <ReportsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/maintenance"
        element={
          <ProtectedRoute roles={["admin"]}>
            <MaintenancePage />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}
