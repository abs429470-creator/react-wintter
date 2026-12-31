import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import FormField from '../components/FormField.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import Spinner from '../components/Spinner.jsx';
import { courses as coursesApi } from '../services/index.js';

const EMPTY_FORM = { name: '', description: '', instructor: '', category: '', capacity: '' };

// עמוד טופס קורס — משמש ליצירה ולעריכה.
//   /courses/new      → יצירה (POST)   ואז ניווט לדף הפרטים של הקורס החדש.
//   /courses/:id/edit → עריכה (PATCH)  ואז חזרה לדף הפרטים.
export default function CourseFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [isLoading, setIsLoading] = useState(isEdit);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState(null);
  const [loadFailed, setLoadFailed] = useState(false);

  // במצב עריכה — טוענים את הקורס וממלאים את הטופס.
  useEffect(() => {
    if (!isEdit) return;
    let cancelled = false;

    (async () => {
      try {
        const course = await coursesApi.getById(id);
        if (!cancelled) {
          setForm({
            name: course.name,
            description: course.description,
            instructor: course.instructor,
            category: course.category,
            capacity: String(course.capacity),
          });
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
          setLoadFailed(true);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, [id, isEdit]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (isSaving) return;
    setError(null);

    if (!form.name.trim()) return setError('יש למלא שם קורס.');
    if (!form.description.trim()) return setError('יש למלא תיאור.');
    if (!form.instructor.trim()) return setError('יש למלא שם מנחה.');
    if (!form.category.trim()) return setError('יש למלא קטגוריה.');
    if (form.capacity.trim() === '') return setError('יש למלא קיבולת.');
    const capNum = Number(form.capacity);
    if (!Number.isInteger(capNum) || capNum < 0) return setError('קיבולת חייבת להיות מספר שלם אי-שלילי.');

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      instructor: form.instructor.trim(),
      category: form.category.trim(),
      capacity: capNum,
    };

    try {
      setIsSaving(true);
      // ניווט רק אחרי שהשרת אישר — לא לפני.
      const saved = isEdit
        ? await coursesApi.update(id, payload)
        : await coursesApi.create(payload);
      navigate(`/courses/${saved.id}`);
    } catch (err) {
      // כשל — נשארים בטופס ושומרים את הקלט.
      setError(err.message);
      setIsSaving(false);
    }
  }

  // טעינת הקורס לעריכה נכשלה — אין טעם להציג טופס ריק.
  if (loadFailed) {
    return (
      <div className="page">
        <h2>עריכת קורס</h2>
        <ErrorMessage message={error || 'הקורס לא נמצא.'} />
        <Link to="/courses" className="btn-primary">חזרה לרשימת הקורסים</Link>
      </div>
    );
  }

  if (isLoading) return <div className="page"><Spinner /></div>;

  return (
    <div className="page">
      <h2>{isEdit ? 'עריכת קורס' : 'הוספת קורס'}</h2>

      <form onSubmit={handleSubmit} className="inline-form">
        <FormField label="שם קורס" name="name" value={form.name} onChange={handleChange} required />
        <FormField label="תיאור" name="description" value={form.description} onChange={handleChange} required />
        <FormField label="מנחה" name="instructor" value={form.instructor} onChange={handleChange} required />
        <FormField label="קטגוריה" name="category" value={form.category} onChange={handleChange} required />
        <FormField label="קיבולת" name="capacity" type="number" value={form.capacity} onChange={handleChange} required />

        <div className="form-actions">
          <button type="submit" className="btn-primary" disabled={isSaving}>
            {isSaving ? 'שומר...' : isEdit ? 'עדכן' : 'הוסף'}
          </button>
          <button type="button" className="btn-secondary" onClick={() => navigate(-1)} disabled={isSaving}>
            ביטול
          </button>
        </div>
      </form>

      <ErrorMessage message={error} />
    </div>
  );
}
