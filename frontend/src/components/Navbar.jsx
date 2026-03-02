import { Link, NavLink, useNavigate } from "react-router-dom";
import { useState } from "react";
import { Moon, Sun, LogOut, Bell } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useNotifications } from "../context/NotificationsContext";

function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { unreadCount } = useNotifications();
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    navigate(`/?q=${encodeURIComponent(search.trim())}`);
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand">
          BEUBlog
        </Link>
        <nav className="nav-links">
          <NavLink to="/">Ana Sayfa</NavLink>
          {user && <NavLink to="/create">Yeni Yazi</NavLink>}
          {user && <NavLink to="/dashboard">Panel</NavLink>}
        </nav>
        <form className="navbar-search" onSubmit={handleSearchSubmit}>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Yazi ara..." />
          <button type="submit" className="btn btn-sm btn-outline">
            Ara
          </button>
        </form>
        <div className="nav-actions">
          <button type="button" onClick={toggleTheme} className="icon-btn">
            {theme === "light" ? <Moon size={16} /> : <Sun size={16} />}
          </button>
          {user && (
            <Link to="/dashboard" className="btn btn-sm btn-outline">
              <Bell size={14} /> {unreadCount > 0 ? unreadCount : ""}
            </Link>
          )}
          {!user ? (
            <>
              <Link to="/login" className="btn btn-sm">
                Giris
              </Link>
              <Link to="/register" className="btn btn-sm btn-outline">
                Kayit
              </Link>
            </>
          ) : (
            <button type="button" onClick={handleLogout} className="btn btn-sm btn-outline">
              <LogOut size={14} /> Cikis
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
