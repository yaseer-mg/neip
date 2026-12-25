import { NavLink } from "react-router-dom";

export default function Header() {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <NavLink className="brand" to="/" aria-label="NEIP dashboard">NEIP</NavLink>
        <nav aria-label="Main navigation">
          <NavLink to="/">Dashboard</NavLink>
          <NavLink to="/about">About</NavLink>
          <NavLink to="/admin/login">Admin</NavLink>
        </nav>
      </div>
    </header>
  );
}
