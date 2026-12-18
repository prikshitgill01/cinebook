import { useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectFavouriteIds } from '../store/favouritesSlice';
import { selectActiveBookings } from '../store/bookingSlice';
import { useAuth } from '../hooks/useAuth';
import './Navbar.css';

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const favouriteIds = useSelector(selectFavouriteIds);
  const activeBookings = useSelector(selectActiveBookings);
  const { user, isAuthenticated, logout } = useAuth();

  const closeMenu = useCallback(() => setIsMenuOpen(false), []);

  const handleToggleMenu = useCallback(() => {
    setIsMenuOpen((prev) => !prev);
  }, []);

  const handleLogout = useCallback(() => {
    logout();
    closeMenu();
  }, [logout, closeMenu]);

  return (
    <header>
      <nav className="navbar" aria-label="Main Navigation">
        <div className="navbar-container">
          <Link to="/" className="navbar-logo" onClick={closeMenu}>
            <span className="logo-icon" role="img" aria-label="movie camera">
              🎬
            </span>
            <span className="logo-text">CineBook</span>
          </Link>

          <button
            type="button"
            className="menu-toggle"
            onClick={handleToggleMenu}
            aria-expanded={isMenuOpen}
            aria-controls="primary-navigation"
            aria-label="Toggle navigation menu"
          >
            {isMenuOpen ? '✕' : '☰'}
          </button>

          <ul id="primary-navigation" className={`nav-links ${isMenuOpen ? 'active' : ''}`}>
            <li>
              <NavLinkWithClose to="/" end onClick={closeMenu}>
                Home
              </NavLinkWithClose>
            </li>
            <li>
              <NavLinkWithClose to="/movies" onClick={closeMenu}>
                Movies
              </NavLinkWithClose>
            </li>
            <li>
              <NavLinkWithClose to="/favourites" onClick={closeMenu} className="badge-link">
                Favourites
                {favouriteIds.length > 0 && (
                  <span className="nav-badge" title={`${favouriteIds.length} favourites`}>
                    {favouriteIds.length}
                  </span>
                )}
              </NavLinkWithClose>
            </li>
            <li>
              <NavLinkWithClose to="/my-bookings" onClick={closeMenu} className="badge-link">
                My Bookings
                {activeBookings.length > 0 && (
                  <span
                    className="nav-badge count-active"
                    title={`${activeBookings.length} active bookings`}
                  >
                    {activeBookings.length}
                  </span>
                )}
              </NavLinkWithClose>
            </li>
            <li>
              <NavLinkWithClose to="/about" onClick={closeMenu}>
                About
              </NavLinkWithClose>
            </li>
            <li>
              <NavLinkWithClose to="/contact" onClick={closeMenu}>
                Contact
              </NavLinkWithClose>
            </li>

            {isAuthenticated ? (
              <li className="user-nav-item">
                <span className="user-greeting" title={user?.email}>
                  👤 {user?.name}
                </span>
                <button type="button" className="logout-btn" onClick={handleLogout}>
                  Logout
                </button>
              </li>
            ) : (
              <li>
                <NavLinkWithClose to="/login" className="login-btn" onClick={closeMenu}>
                  Login
                </NavLinkWithClose>
              </li>
            )}
          </ul>
        </div>
      </nav>
    </header>
  );
}

import { NavLink } from 'react-router-dom';

function NavLinkWithClose({ children, ...props }) {
  return <NavLink {...props}>{children}</NavLink>;
}

export default Navbar;
