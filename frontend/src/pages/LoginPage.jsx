import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { loginUser } from "../api/authApi";
import { useAuth } from "../context/AuthContext";
export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFieldError(""); setServerError("");
    if (!identifier.trim() || !password) { setFieldError("Please enter your username or email and your password."); return; }
    setLoading(true);
    try {
      const payload = identifier.includes("@") ? { email: identifier.trim(), password } : { username: identifier.trim(), password };
      const data = await loginUser(payload);
      login(data.jwt_token || data.token, { username: data.username || identifier.trim(), email: data.email || "" });
      navigate("/employees", { replace: true });
    } catch (err) { setServerError(err.message || "Login failed. Please check your credentials."); }
    finally { setLoading(false); }
  };

  return (
    <div className="auth-container">
      <div className="card auth-card">
        <h1>Sign In</h1>
        <p className="muted-text">Access your secure employee workspace</p>
        {searchParams.get("expired") === "1" && <div className="alert alert-warning" role="alert">Your session expired or is invalid. Please sign in again.</div>}
        {(fieldError || serverError) && <div className="alert alert-error" role="alert">{fieldError || serverError}</div>}
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group"><label htmlFor="identifier">Username or Email</label><input id="identifier" type="text" value={identifier} onChange={(e) => setIdentifier(e.target.value)} placeholder="e.g. usera@example.com or userA_test" autoComplete="username" required /></div>
          <div className="form-group"><label htmlFor="password">Password</label><input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" autoComplete="current-password" required /></div>
          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>{loading ? "Signing in..." : "Login"}</button>
        </form>
        <p className="auth-footer">Don&apos;t have an account? <Link to="/signup">Create one</Link></p>
      </div>
    </div>
  );
}
