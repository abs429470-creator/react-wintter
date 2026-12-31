import { NavLink, Outlet } from 'react-router';
import { useAuth } from '../auth/useAuth.js';

// המסגרת המשותפת לכל הדפים: כותרת, ניווט, ואזור תוכן.
export default function Layout() {
  const { logout } = useAuth();

  return (
    <div className="app-shell">
      <header className="app-header">
        <h1>ניהול סטודנטים וקורסים</h1>

        <nav className="app-nav">
          <NavLink to="/" end className={({ isActive }) => (isActive ? 'active' : '')}>
            בית
          </NavLink>
          <NavLink to="/students" className={({ isActive }) => (isActive ? 'active' : '')}>
            סטודנטים
          </NavLink>
          <NavLink to="/courses" className={({ isActive }) => (isActive ? 'active' : '')}>
            קורסים
          </NavLink>
          <button type="button" className="logout-btn" onClick={logout}>
            התנתקות
          </button>
        </nav>
      </header>

      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
