import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import ErrorMessage from '../components/ErrorMessage.jsx';
import Spinner from '../components/Spinner.jsx';
import Toast from '../components/Toast.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { courses as coursesApi } from '../services/index.js';

// דף רשימת הקורסים — מחובר לשרת דרך services/index.js.
// שלוש המצבים (§4): isLoading / error / courses.
// הטופס ליצירה ולעריכה הועבר ל-CourseFormPage (/courses/new , /courses/:id/edit).
// כאן נשארו: הטבלה, קישור לפרטים, כפתור עריכה (ניווט), ומחיקה עם ConfirmDialog.
export default function CoursesPage() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState('');
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [isSaving, setIsSaving] = useState(false); // מונע לחיצה כפולה

  const clearToast = useCallback(() => setToast(''), []);
  const cancelDelete = useCallback(() => setConfirmTarget(null), []);

  // טעינה ראשונית — פעם אחת, בכניסה לדף.
  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        setIsLoading(true);
        setError(null);
        const data = await coursesApi.list();
        if (!cancelled) setCourses(data);
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  function handleDeleteClick(course) {
    setConfirmTarget(course);
  }

  async function handleConfirmDelete() {
    if (!confirmTarget || isSaving) return;

    try {
      setIsSaving(true);
      await coursesApi.remove(confirmTarget.id);
      setCourses((prev) => prev.filter((c) => c.id !== confirmTarget.id));
      setToast(`הקורס "${confirmTarget.name}" נמחק.`);
      setConfirmTarget(null);
    } catch (err) {
      setError(err.message);
      setConfirmTarget(null);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="page">
      <div className="page-head">
        <h2>קורסים</h2>
        <button type="button" className="btn-primary" onClick={() => navigate('/courses/new')}>
          הוספת קורס
        </button>
      </div>

      <ErrorMessage message={error} />
      <Toast message={toast} onDone={clearToast} />

      {isLoading ? (
        <Spinner />
      ) : (
        <>
          <table className="data-table">
            <thead>
              <tr>
                <th>שם קורס</th>
                <th>תיאור</th>
                <th>פרטים</th>
                <th>פעולות</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((c) => (
                <tr key={c.id}>
                  <td>{c.name}</td>
                  <td>{c.description}</td>
                  <td>
                    <Link to={`/courses/${c.id}`} className="btn-secondary">פרטים</Link>
                  </td>
                  <td className="row-actions">
                    <button type="button" className="btn-secondary" onClick={() => navigate(`/courses/${c.id}/edit`)}>
                      עריכה
                    </button>
                    <button type="button" className="btn-danger" onClick={() => handleDeleteClick(c)}>
                      מחיקה
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {courses.length === 0 && !error && <p className="empty-state">אין קורסים להצגה</p>}
        </>
      )}

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        message={confirmTarget ? `למחוק את הקורס "${confirmTarget.name}"?` : ''}
        onConfirm={handleConfirmDelete}
        onCancel={cancelDelete}
      />
    </div>
  );
}
