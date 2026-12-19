// AI-GENERATED: First version written by Claude (Anthropic). Reviewed, tested and committed by Cam Rasmussen.
// Navigation bar shown on every page after login. NavLink highlights the current page.
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function NavBar() {
  const { user, isLead, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) {
    return (
      <header className="navbar">
        <span className="brand">ShiftBoard</span>
      </header>
    );
  }

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <header className="navbar">
      <span className="brand">ShiftBoard</span>
      {/* AI-GENERATED (GitHub Copilot): added the aria-label so screen readers know this is the main navigation. */}
      <nav aria-label="Main navigation">
        <NavLink to="/schedule">Schedule</NavLink>
        <NavLink to="/notes">Shift Notes</NavLink>
        <NavLink to="/goals">Goals</NavLink>
        {isLead && <NavLink to="/team">Team</NavLink>}
        <button type="button" className="link-button" onClick={handleLogout}>
          Log out
        </button>
      </nav>
    </header>
  );
}
