import { useEffect } from 'react';

// התראת הצלחה שנעלמת לבד אחרי כמה שניות, בלי מגע של המשתמשת.
// אם מוצגת התראה חדשה — הטיימר הישן מבוטל (cleanup של useEffect).
export default function Toast({ message, onDone, duration = 3000 }) {
  useEffect(() => {
    if (!message) return undefined;
    const timerId = setTimeout(onDone, duration);
    return () => clearTimeout(timerId);
  }, [message, onDone, duration]);

  if (!message) return null;

  return (
    <div className="toast" role="status" aria-live="polite">
      {message}
    </div>
  );
}
