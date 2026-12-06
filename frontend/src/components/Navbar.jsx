import { Link, NavLink, useNavigate } from "react-router-dom";
import { Users, UserPlus, LogOut, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";
export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = () => { logout(); navigate("/login", { replace: true }); };
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={isAuthenticated ? "/employees" : "/login"} className="brand"><ShieldCheck size={24} /><span>COMP3123 StaffPortal</span></Link>
        <nav className="nav-links" aria-label="Main Navigation">
          {isAuthenticated ? (
            <>
              <NavLink to="/employees" end className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}><Users size={16} /><span>Employees</span></NavLink>
              <NavLink to="/employees/new" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}><UserPlus size={16} /><span>Add Employee</span></NavLink>
              {user?.username && <span className="user-badge">@{user.username}</span>}
              <button type="button" onClick={handleLogout} className="btn btn-outline-light btn-sm"><LogOut size={16} /><span>Logout</span></button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>Login</NavLink>
              <NavLink to="/signup" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>Sign Up</NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
