import { Link } from "react-router-dom";
export default function NotFoundPage() {
  return <div className="auth-container"><div className="card state-box"><h1>404 — Page Not Found</h1><p className="muted-text">The page you requested does not exist.</p><Link to="/employees" className="btn btn-primary">Go to Employees</Link></div></div>;
}
