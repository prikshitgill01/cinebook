import { Link } from 'react-router-dom';
import './Footer.css';

const CURRENT_YEAR = new Date().getFullYear();

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-grid">
          <div className="footer-brand">
            <h3>🎬 CineBook</h3>
            <p>
              Your modern platform for booking cinema tickets online. Discover live TMDB movies,
              select your favorite seats, and enjoy seamless theater entertainment.
            </p>
            <div className="tech-stack-tag">
              Built with React • Redux Toolkit • Context API • TMDB API • Vite
            </div>
          </div>

          <div className="footer-column">
            <h4>Quick Links</h4>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/movies">Browse Movies</Link></li>
              <li><Link to="/favourites">Watchlist & Favourites</Link></li>
              <li><Link to="/my-bookings">My Bookings</Link></li>
            </ul>
          </div>

          <div className="footer-column">
            <h4>Explore</h4>
            <ul>
              <li><Link to="/about">About CineBook</Link></li>
              <li><Link to="/contact">Help & Contact</Link></li>
              <li><Link to="/login">Account Sign In</Link></li>
              <li><Link to="/signup">Register</Link></li>
            </ul>
          </div>

          <div className="footer-column">
            <h4>Project Highlights</h4>
            <ul>
              <li><span className="footer-info-text">Data Source: Live TMDB REST API</span></li>
              <li><span className="footer-info-text">Milestone: Evaluation 3</span></li>
              <li><span className="footer-info-text">Architecture: Redux + Context</span></li>
              <li><span className="footer-info-text">Testing: Vitest + RTL</span></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; {CURRENT_YEAR} CineBook — Movie Ticket Booking System. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
