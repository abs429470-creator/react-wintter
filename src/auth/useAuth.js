import { useContext } from 'react';
import { AuthContext } from './AuthContext.jsx';

// כל קומפוננטה שקוראת למפתח כותבת: const { authKey } = useAuth();
// אם שכחנו לעטוף את האתר ב-<AuthProvider> — תזרק שגיאה ברורה.
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);

  if (context === null) {
    throw new Error('useAuth חייב להיקרא בתוך <AuthProvider>');
  }

  return context;
}
