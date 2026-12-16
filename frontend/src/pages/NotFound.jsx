import { Link } from 'react-router-dom';

// דף 404 — מוצג בכתובת שאינה מוכרת.
export default function NotFound() {
  return (
    <div className="page not-found">
      <h2>הדף לא נמצא</h2>
      <p>הכתובת שחיפשת אינה קיימת באתר.</p>
      <Link to="/students" className="btn-primary">
        חזרה לדף הסטודנטים
      </Link>
    </div>
  );
}
