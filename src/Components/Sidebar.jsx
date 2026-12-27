import { NavLink } from 'react-router-dom';
import {
  FiHome,
  FiBookOpen,
  FiImage,
  FiSettings,
  FiPlus,
} from 'react-icons/fi';
import { useKeepsakes } from '../context/KeepsakeContext.jsx';
import './Sidebar.css';

const Sidebar = () => {
  const { settings } = useKeepsakes();
  const displayName = settings?.displayName?.trim() || 'Prazna';
  const initial = displayName[0].toUpperCase();

  return (
    <aside className="sidebar-container">
      <div className="sidebar-header">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M5 19C6.5 11.5 11.5 6.5 19.5 4.5C18.5 12 13.5 17 5 19Z"
            stroke="var(--accent)"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M4.5 19.5C9 15 13 11 17 7.5"
            stroke="var(--text-heading)"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        </svg>
        <span>Pages</span>
      </div>
      <nav className="sidebar-nav" aria-label="Main">
        <ul>
          <li>
            <NavLink to="/" end className="nav-item">
              <FiHome />
              <span>Home</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/new-entry" className="nav-item">
              <FiPlus />
              <span>New Entry</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/all-entries" className="nav-item">
              <FiBookOpen />
              <span>All Entries</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/moodboard" className="nav-item">
              <FiImage />
              <span>Moodboard</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/settings" className="nav-item">
              <FiSettings />
              <span>Settings</span>
            </NavLink>
          </li>
        </ul>
      </nav>
      <footer className="sidebar-footer">
        <NavLink to="/settings" className="profile-link">
          {settings?.photo ? (
            <img src={settings.photo} alt="Your profile" />
          ) : (
            <span className="profile-avatar-fallback" aria-hidden="true">
              {initial}
            </span>
          )}
          <span>{displayName}</span>
        </NavLink>
      </footer>
    </aside>
  );
};

export default Sidebar;
