import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import ErrorMessage from '../components/ErrorMessage.jsx';
import Spinner from '../components/Spinner.jsx';
import { courses as coursesApi } from '../services/index.js';

// דף פרטי קורס — /courses/:id
// טוען את הקורס ואת הסטודנטים הרשומים ישירות מהשרת,
// כך שהדף עובד גם בפתיחת קישור ישיר וברענון (לא מסתמך על הניווט הקודם).
export default function CourseDetailsPage() {
  const { id } = useParams(); // מחרוזת מהכתובת

  const [course, setCourse] = useState(null);
  const [students, setStudents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notFound, setNotFound] = useState(false);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setNotFound(false);
    try {
      // שני הבקשות במקביל — קורס + סטודנטים בקורס
      const [courseData, studentsData] = await Promise.all([
        coursesApi.getById(id),
        coursesApi.getStudents(id),
      ]);
      setCourse(courseData);
      setStudents(studentsData);
    } catch (err) {
      // 404 מהשרת = קורס לא קיים (למשל /courses/999999)
      if (err.status === 404) {
        setNotFound(true);
      } else {
        setError(err.message);
      }
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    let cancelled = false;
    // עטיפה כדי לא לעדכן state אחרי עזיבת הדף
    (async () => {
      if (cancelled) return;
      await load();
    })();
    return () => {
      cancelled = true;
    };
  }, [load]);

  if (isLoading) return <div className="page"><Spinner /></div>;

  if (notFound) {
    return (
      <div className="page not-found">
        <h2>הקורס לא נמצא</h2>
        <p>לא קיים קורס במספר {id}.</p>
        <Link to="/courses" className="btn-primary">חזרה לרשימת הקורסים</Link>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page">
        <h2>פרטי קורס</h2>
        <ErrorMessage message={error} />
        <Link to="/courses" className="btn-primary">חזרה לרשימת הקורסים</Link>
      </div>
    );
  }

  // הגנת עומק: אין להשתמש ב-course לפני שהוא קיים.
  if (!course) return <div className="page"><Spinner /></div>;

  const taken = students.length;
  const free = Math.max((course.capacity ?? 0) - taken, 0);

  return (
    <div className="page course-details">
      <h2>{course.name}</h2>

      <dl className="details-grid">
        <dt>מנחה</dt>
        <dd>{course.instructor || '—'}</dd>

        <dt>קטגוריה</dt>
        <dd>{course.category || '—'}</dd>

        <dt>תיאור</dt>
        <dd>{course.description || '—'}</dd>

        <dt>קיבולת</dt>
        <dd>{course.capacity}</dd>

        <dt>נרשמות</dt>
        <dd>{taken}</dd>

        <dt>מקומות פנויים</dt>
        <dd className={free === 0 ? 'is-full' : ''}>{free}</dd>
      </dl>

      <h3 className="details-subtitle">סטודנטים רשומים ({taken})</h3>

      {taken === 0 ? (
        <p className="empty-state">אין סטודנטים רשומים לקורס זה.</p>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>שם מלא</th>
              <th>ת.ז</th>
              <th>תאריך לידה</th>
            </tr>
          </thead>
          <tbody>
            {students.map((s) => (
              <tr key={s.id}>
                <td>{s.fullName}</td>
                <td>{s.id}</td>
                <td>{s.birthDate}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <div className="details-actions">
        <Link to={`/courses/${course.id}/edit`} className="btn-primary">עריכה</Link>
        <Link to="/courses" className="btn-secondary">חזרה לרשימת הקורסים</Link>
      </div>
    </div>
  );
}
