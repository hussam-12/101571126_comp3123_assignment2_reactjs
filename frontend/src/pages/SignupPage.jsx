import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signupUser } from "../api/authApi";
export default function SignupPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const next = {};
    if (!form.username.trim() || form.username.trim().length < 3) next.username = "Username must be at least 3 characters.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = "Please enter a valid email address.";
    if (!form.password || form.password.length < 6) next.password = "Password must be at least 6 characters.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError(""); setSuccessMsg("");
    if (!validate()) return;
    setLoading(true);
    try {
      await signupUser({ username: form.username.trim(), email: form.email.trim(), password: form.password });
      setSuccessMsg("Account created! Redirecting to login...");
      setTimeout(() => navigate("/login"), 1000);
    } catch (err) { setServerError(err.message || "Registration failed."); }
    finally { setLoading(false); }
  };

  return (
    <div className="auth-container">
      <div className="card auth-card">
        <h1>Create Account</h1>
        <p className="muted-text">Register a new manager account</p>
        {serverError && <div className="alert alert-error" role="alert">{serverError}</div>}
        {successMsg && <div className="alert alert-success" role="status">{successMsg}</div>}
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group"><label htmlFor="username">Username</label><input id="username" type="text" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} placeholder="Minimum 3 characters" autoComplete="username" required />{errors.username && <span className="field-error">{errors.username}</span>}</div>
          <div className="form-group"><label htmlFor="email">Email</label><input id="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" autoComplete="email" required />{errors.email && <span className="field-error">{errors.email}</span>}</div>
          <div className="form-group"><label htmlFor="password">Password</label><input id="password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Minimum 6 characters" autoComplete="new-password" required />{errors.password && <span className="field-error">{errors.password}</span>}</div>
          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>{loading ? "Creating Account..." : "Sign Up"}</button>
        </form>
        <p className="auth-footer">Already have an account? <Link to="/login">Sign in</Link></p>
      </div>
    </div>
  );
}
