import { Route, Routes } from 'react-router';
import Layout from './components/Layout.jsx';
import HomePage from './pages/HomePage.jsx';
import StudentsPage from './pages/StudentsPage.jsx';
import CoursesPage from './pages/CoursesPage.jsx';
import NotFound from './pages/NotFound.jsx';
import CourseFormPage from './pages/CourseFormPage.jsx';
import CourseDetailsPage from './pages/CourseDetailsPage.jsx';

// הניווט של האתר: כל כתובת → הדף המתאים.
// Layout הוא "נתיב אב" — הוא עוטף את כל הילדים דרך <Outlet />.
export default function App() {
  return (
    <Routes>
      {/* נתיב אב ללא path: לא תופס כתובת, אלא עוטף את כל הילדים */}
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/students" element={<StudentsPage />} />
        <Route path="/courses" element={<CoursesPage />} />
        <Route path="/courses/new" element={<CourseFormPage />} />
        <Route path="/courses/:id" element={<CourseDetailsPage />} />
        <Route path="/courses/:id/edit" element={<CourseFormPage />} />
        {/* חייב להיות אחרון: תופס כל כתובת שלא הותאמה */}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
