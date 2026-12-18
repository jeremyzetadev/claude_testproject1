import { NavLink } from 'react-router-dom';

export default function Navbar() {
  return (
    <nav className="navbar">
      <span className="brand">Grocery List</span>
      <div className="nav-links">
        <NavLink to="/" end>
          List
        </NavLink>
        <NavLink to="/sent">Sent</NavLink>
        <NavLink to="/status">Status</NavLink>
        <NavLink to="/about">About</NavLink>
      </div>
    </nav>
  );
}
