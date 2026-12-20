import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import FormField from '../components/FormField.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import Spinner from '../components/Spinner.jsx';
import Toast from '../components/Toast.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { courses as coursesApi } from '../services/index.js';

const EMPTY_FORM = { name: '', description: '', instructor: '', category: '', capacity: '' };

// דף ניהול הקורסים — מחובר לשרת דרך services/index.js.
// שלוש המצבים (§4): isLoading / error / courses.
//
// ⚠️ מבנה הקובץ זהה כמעט לחלוטין ל-StudentsPage.jsx — ראו שם הסבר מלא על הזרימה.
// ההבדלים היחידים: השדות (name, description), אין ולידציית ת.ז, ואין שדה נעול בעריכה.
//
// 📌 שינוי עתידי (כשיהיה דף CRUD שלישי, או כשהכפילות תפריע לתחזוקה):
//    לחלץ את החלקים הזהים לקובץ אחד משותף. שתי אפשרויות מקובלות:
//      א. Hook מותאם  src/hooks/useCrudPage.js   — מנהל items/form/editingId/toast/error
//         ומקבל emptyForm + validate. הדף נשאר "דק".
//      ב. קומפוננטה גנרית  src/components/CrudTable.jsx  — מקבלת
//         columns/fields/validate/api ומציירת טופס+טבלה+Dialogs.
//    בכל מקרה: לוודא ששלושת המצבים (Loading/Error/Data) נשמרים — זה הלב של §4.
export default function CoursesPage() {
  const [courses, setCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [editingId, setEditingId] = useState(null);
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

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (isSaving) return;

    setError(null);

    if (!form.name.trim()) {
      setError('יש למלא שם קורס.');
      return;
    }
    if (!form.description.trim()) {
      setError('יש למלא תיאור.');
      return;
    }
    if (!form.instructor.trim()) {
      setError('יש למלא שם מנחה.');
      return;
    }
    if (!form.category.trim()) {
      setError('יש למלא קטגוריה.');
      return;
    }
    const capNum = Number(form.capacity);
    if (!Number.isInteger(capNum) || capNum < 0) {
      setError('קיבולת חייבת להיות מספר שלם אי-שלילי.');
      return;
    }

    try {
      setIsSaving(true);

      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        instructor: form.instructor.trim(),
        category: form.category.trim(),
        capacity: capNum,
      };

      if (editingId === null) {
        // POST — השרת מחזיר את הקורס שנשמר (כולל id סופי).
        const saved = await coursesApi.create(payload);
        setCourses((prev) => [...prev, saved]);
        setToast(`הקורס "${saved.name}" נוסף בהצלחה.`);
      } else {
        // PATCH — רק השדות שהשתנו.
        const updated = await coursesApi.update(editingId, payload);
        setCourses((prev) => prev.map((c) => (c.id === editingId ? updated : c)));
        setToast(`הקורס "${updated.name}" עודכן.`);
      }

      setForm({ ...EMPTY_FORM });
      setEditingId(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  }

  function handleEdit(course) {
    setForm({
      name: course.name,
      description: course.description,
      instructor: course.instructor,
      category: course.category,
      capacity: String(course.capacity),
    });
    setEditingId(course.id);
    setError(null);
  }

  function handleCancelEdit() {
    setForm({ ...EMPTY_FORM });
    setEditingId(null);
    setError(null);
  }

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
      <h2>קורסים</h2>

      <form onSubmit={handleSubmit} className="inline-form">
        <FormField
          label="שם קורס"
          name="name"
          value={form.name}
          onChange={handleChange}
          required
        />
        <FormField
          label="תיאור"
          name="description"
          value={form.description}
          onChange={handleChange}
          required
        />
        <FormField
          label="מנחה"
          name="instructor"
          value={form.instructor}
          onChange={handleChange}
          required
        />
        <FormField
          label="קטגוריה"
          name="category"
          value={form.category}
          onChange={handleChange}
          required
        />
        <FormField
          label="קיבולת"
          name="capacity"
          type="number"
          value={form.capacity}
          onChange={handleChange}
          required
        />

        <div className="form-actions">
          <button type="submit" className="btn-primary" disabled={isSaving}>
            {editingId ? 'עדכן' : 'הוסף'}
          </button>
          {editingId && (
            <button type="button" className="btn-secondary" onClick={handleCancelEdit}>
              ביטול
            </button>
          )}
        </div>
      </form>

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
                    <button type="button" className="btn-secondary" onClick={() => handleEdit(c)}>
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
