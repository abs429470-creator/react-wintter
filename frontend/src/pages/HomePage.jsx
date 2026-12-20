import { Link } from 'react-router';

// דף הבית — סטטי לחלוטין.
// אין כאן useEffect ואין קריאת API: הדף לא צריך נתונים מהשרת,
// ולכן לא נשלחת שום בקשת רשת כשהוא נטען.
export default function HomePage() {
  return (
    <div className="page home-page">
      <h2>מרכז החוגים "שבת אחיות"</h2>

      <div className="home-intro">
        <p>
          ברוכים הבאים למערכת ניהול הקורסים של מרכז החוגים "שבת אחיות" של בית הספר.
           המרכז פועל כמסגרת של תעסוקה, חינוך והעשרה לבנות בית יעקב, ומעניק
          להן מקום תורני ומכבד לפתח כישורים, לרכוש מקצוע ולבנות את דרכן.
        </p>
        <p>
          החוגים מאפשרים לבנות
          להנות מתחומי מלאכה ומקצוע ברוח תורנית, תוך שמירה קפדנית על צניעות
          ועל אורח חיים של בית יעקב.
        </p>
      </div>

      <div className="home-highlights">
        <div className="home-highlight">
          <h3>תעסוקה</h3>
          <p>הכשרה מעשית בתחומי מלאכה ומקצוע, עם כלים להשתלבות בעבודה.</p>
        </div>

        <div className="home-highlight">
          <h3>חינוך</h3>
          <p>ליווי חינוכי במידות, בצניעות ובאורח חיים תורני, ברוח בית יעקב.</p>
        </div>

        <div className="home-highlight">
          <h3>חוויה</h3>
          <p>מסגרת חברתית חמה, מכבדת ומעצימה לבנות.</p>
        </div>
      </div>

      <div className="home-cta">
        <Link to="/courses" className="btn-primary">לכל הקורסים</Link>
      </div>
    </div>
  );
}
