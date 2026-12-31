import { useEffect } from 'react';

// קופסת אישור מעוצבת. בנויה כשכבה מעל העמוד.
// מקבלת את ההחלטה החוצה (onConfirm / onCancel) — לא מבצעת שום פעולה בעצמה.
export default function ConfirmDialog({ open, message, onConfirm, onCancel }) {
  // סגירה בלחיצה על Escape — רק כשהחלון פתוח.
  useEffect(() => {
    if (!open) return undefined;

    function handleKeyDown(e) {
      if (e.key === 'Escape') onCancel();
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div className="dialog-overlay" onClick={onCancel}>
      <div
        className="dialog-box"
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()} // לחיצה בתוך הקופסה לא סוגרת
      >
        <p className="dialog-message">{message}</p>
        <div className="dialog-actions">
          <button type="button" className="btn-secondary" onClick={onCancel}>
            ביטול
          </button>
          <button type="button" className="btn-danger" onClick={onConfirm}>
            מחיקה
          </button>
        </div>
      </div>
    </div>
  );
}
