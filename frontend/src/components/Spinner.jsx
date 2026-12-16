// מצב "טוען" — מוצג בזמן המתנה לנתונים מהשרת (שלב 2).
// העיצוב (.spinner) נמצא ב-index.css.
export default function Spinner() {
  return (
    <div className="spinner-wrapper" role="status" aria-live="polite">
      <div className="spinner" />
      <span>טוען...</span>
    </div>
  );
}
