// תיבת שגיאה. מקבלת את ההודעה מההורה (באה מהשרת או מה-catch).
// אם אין הודעה — לא מציגה כלום.
export default function ErrorMessage({ message }) {
  if (!message) return null;

  return (
    <div className="error-box" role="alert">
      {message}
    </div>
  );
}
