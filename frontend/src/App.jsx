import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import StudentsPage from './pages/StudentsPage.jsx';
import CoursesPage from './pages/CoursesPage.jsx';
import NotFound from './pages/NotFound.jsx';

// הניווט של האתר: כל כתובת → הדף המתאים. Layout עוטף את כולם.
export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to="/students" replace />} />
        <Route path="/students" element={<StudentsPage />} />
        <Route path="/courses" element={<CoursesPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  );
}
