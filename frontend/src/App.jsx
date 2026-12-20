import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import StudentsPage from './pages/StudentsPage.jsx';
import CoursesPage from './pages/CoursesPage.jsx';
import NotFound from './pages/NotFound.jsx';

// הניווט של האתר: כל כתובת → הדף המתאים.
// Layout הוא "נתיב אב" — הוא עוטף את כל הילדים דרך <Outlet />.
export default function App() {
  return (
    <Routes>
      {/* נתיב אב ללא path: לא תופס כתובת, אלא עוטף את כל הילדים */}
      <Route element={<Layout />}>
        <Route path="/" element={<Navigate to="/students" replace />} />
        <Route path="/students" element={<StudentsPage />} />
        <Route path="/courses" element={<CoursesPage />} />
        {/* חייב להיות אחרון: תופס כל כתובת שלא הותאמה */}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
