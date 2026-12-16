import { useCallback, useEffect, useState } from 'react';
import FormField from '../components/FormField.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import Spinner from '../components/Spinner.jsx';
import Toast from '../components/Toast.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { validateIsraeliId } from '../utils/validateIsraeliId.js';
import { students as studentsApi } from '../services/index.js';

const EMPTY_FORM = { fullName: '', id: '', birthDate: '' };

// דף ניהול הסטודנטים — מחובר לשרת דרך services/index.js.
// שלוש המצבים (§4): isLoading / error / students.
//
// 📌 כפילות מכוונת עם CoursesPage.jsx (אותו מבנה). ראו הערות שם.
export default function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [editingId, setEditingId] = useState(null); // null = מצב הוספה
  const [toast, setToast] = useState('');
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [isSaving, setIsSaving] = useState(false); // מונע לחיצה כפולה

  const clearToast = useCallback(() => setToast(''), []);
  const cancelDelete = useCallback(() => setConfirmTarget(null), []);

  // טעינה ראשונית — פעם אחת, בכניסה לדף (מערך תלויות ריק).
  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        setIsLoading(true);
        setError(null);
        const data = await studentsApi.list();
        if (!cancelled) setStudents(data);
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

    if (!form.fullName.trim()) {
      setError('יש למלא שם מלא.');
      return;
    }
    if (!validateIsraeliId(form.id)) {
      setError('מספר ת.ז אינו תקין.');
      return;
    }
    if (!form.birthDate) {
      setError('יש למלא תאריך לידה.');
      return;
    }

    try {
      setIsSaving(true);

      if (editingId === null) {
        // POST — השרת מחזיר את הסטודנט שנשמר (כולל id סופי).
        const saved = await studentsApi.create({
          fullName: form.fullName.trim(),
          id: form.id,
          birthDate: form.birthDate,
        });
        setStudents((prev) => [...prev, saved]);
        setToast(`הסטודנט ${saved.fullName} נוסף בהצלחה.`);
      } else {
        // PATCH — רק השדות שהשתנו. ת.ז נעולה בעריכה.
        const updated = await studentsApi.update(editingId, {
          fullName: form.fullName.trim(),
          birthDate: form.birthDate,
        });
        setStudents((prev) => prev.map((s) => (s.id === editingId ? updated : s)));
        setToast(`פרטי הסטודנט ${updated.fullName} עודכנו.`);
      }

      setForm({ ...EMPTY_FORM });
      setEditingId(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  }

  function handleEdit(student) {
    setForm({ fullName: student.fullName, id: student.id, birthDate: student.birthDate });
    setEditingId(student.id);
    setError(null);
  }

  function handleCancelEdit() {
    setForm({ ...EMPTY_FORM });
    setEditingId(null);
    setError(null);
  }

  function handleDeleteClick(student) {
    setConfirmTarget(student);
  }

  async function handleConfirmDelete() {
    if (!confirmTarget || isSaving) return;

    try {
      setIsSaving(true);
      await studentsApi.remove(confirmTarget.id);
      setStudents((prev) => prev.filter((s) => s.id !== confirmTarget.id));
      setToast(`הסטודנט ${confirmTarget.fullName} נמחק.`);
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
      <h2>סטודנטים</h2>

      <form onSubmit={handleSubmit} className="inline-form">
        <FormField
          label="שם מלא"
          name="fullName"
          value={form.fullName}
          onChange={handleChange}
          required
        />
        <FormField
          label="ת.ז"
          name="id"
          value={form.id}
          onChange={handleChange}
          required
          disabled={editingId !== null}
        />
        <FormField
          label="תאריך לידה"
          name="birthDate"
          type="date"
          value={form.birthDate}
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
                <th>שם מלא</th>
                <th>ת.ז</th>
                <th>תאריך לידה</th>
                <th>פעולות</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s.id}>
                  <td>{s.fullName}</td>
                  <td>{s.id}</td>
                  <td>{s.birthDate}</td>
                  <td className="row-actions">
                    <button type="button" className="btn-secondary" onClick={() => handleEdit(s)}>
                      עריכה
                    </button>
                    <button type="button" className="btn-danger" onClick={() => handleDeleteClick(s)}>
                      מחיקה
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {students.length === 0 && !error && <p className="empty-state">אין סטודנטים להצגה</p>}
        </>
      )}

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        message={confirmTarget ? `למחוק את הסטודנט "${confirmTarget.fullName}"?` : ''}
        onConfirm={handleConfirmDelete}
        onCancel={cancelDelete}
      />
    </div>
  );
}
