import React from 'react';
import { Link } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import { FaStore } from 'react-icons/fa';

const Navbar: React.FC = () => {
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  const handleLogout = () => {
    const confirmLogout = window.confirm("Are you sure you want to logout?");
    if (confirmLogout) {
      localStorage.removeItem('authToken');
      localStorage.removeItem('adminToken');
      localStorage.removeItem('user');
      localStorage.removeItem('userEmail');
      localStorage.removeItem('userId');
      window.location.href = '/login';
    }
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark px-4 py-2">
      <Link className="navbar-brand" to="/">Flipkart</Link>

      {/* Toggler for small screens */}
      <button
        className="navbar-toggler"
        type="button"
        data-bs-toggle="collapse"
        data-bs-target="#navbarNav"
        aria-controls="navbarNav"
        aria-expanded="false"
        aria-label="Toggle navigation"
      >
        <span className="navbar-toggler-icon"></span>
      </button>

      {/* Collapsible content */}
      <div className="collapse navbar-collapse justify-content-end" id="navbarNav">
        <ul className="navbar-nav">
          <li className="nav-item">
            <Link className="nav-link" to="/">Home</Link>
          </li>

          {user?.role === "user" && (
            <>
              <li className="nav-item">
                <Link className="nav-link" to="/sellerRequest">
                  <FaStore className="me-1" />Sell own
                </Link>
              </li>
              <li className="nav-item"><Link className="nav-link" to="/wishlist">Wishlist</Link></li>
              <li className="nav-item"><Link className="nav-link" to="/cart">Cart</Link></li>
            </>
          )}

          {user?.role === "seller" && (
            <>
              <li className="nav-item"><Link className="nav-link" to="/sellerDashboard">Dashboard</Link></li>
              <li className="nav-item"><Link className="nav-link" to="/wishlist">Wishlist</Link></li>
              <li className="nav-item"><Link className="nav-link" to="/cart">Cart</Link></li>
            </>
          )}

          {user?.role === "admin" && (
            <>
              <li className="nav-item"><Link className="nav-link" to="/adminDashboard">Admin</Link></li>
              <li className="nav-item"><Link className="nav-link" to="/adminProfile">Profile</Link></li>
            </>
          )}

          {user ? (
            <li className="nav-item">
              <button className="btn btn-danger ms-3" onClick={handleLogout}>Logout</button>
            </li>
          ) : (
            <>
              <li className="nav-item"><Link className="nav-link" to="/login">Login</Link></li>
              <li className="nav-item"><Link className="nav-link" to="/register">Signup</Link></li>
            </>
          )}
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
