import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const { role = "user" } = useParams();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    email: role === "admin" ? "admin@library.com" : "user@library.com",
    password: role === "admin" ? "Admin123!" : "User123!",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const user = await login({ ...form, role });
      navigate(user.role === "admin" ? "/admin" : "/user");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <p className="eyebrow">Workbook Flow</p>
        <h1>{role === "admin" ? "Admin Login" : "User Login"}</h1>
        <p className="muted">
          Separate login paths for admin and user as requested in the spreadsheet.
        </p>
        <form className="stack" onSubmit={handleSubmit}>
          <label>
            Email
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
          </label>
          {error ? <div className="alert error">{error}</div> : null}
          <button className="primary-btn" disabled={submitting} type="submit">
            {submitting ? "Signing in..." : "Log In"}
          </button>
        </form>
        <div className="switch-row">
          <Link to="/login/admin">Admin Login</Link>
          <Link to="/login/user">User Login</Link>
        </div>
      </div>
    </div>
  );
}
