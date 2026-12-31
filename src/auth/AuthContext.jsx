import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { setAuthKey as setServiceKey } from '../services/index.js';

// מפתח ה-localStorage שבו נשמר המפתח בין רענונים.
const STORAGE_KEY = 'authKey';

// קורא את המפתח ההתחלתי: קודם מה-localStorage, ואם אין — מה-.env.
// (VITE_AUTH_KEY מוזרק ע"י Vite בזמן build/dev.)
function readInitialKey() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) return stored;
  return import.meta.env.VITE_AUTH_KEY || '';
}

// הקופסה שכל הקומפוננטות יקראו ממנה.
// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [authKey, setAuthKey] = useState(readInitialKey);

  // קו הטלפון ל-services: בכל שינוי של המפתח — מעדכנים את המפתח
  // שכל הבקשות לשרת ישלחו ב-header auth-key.
  useEffect(() => {
    setServiceKey(authKey);
  }, [authKey]);

  // שלב 1: "התחברות" = שמירת המפתח ב-State + localStorage.
  // שלב 2: כאן יתווסף סינון אמיתי מול השרת (אין API login — המפתח קבוע).
  // TODO(שלב 2): קריאת אימות מול השרת לפני שמירה
  const login = useCallback((key) => {
    if (!key) return;
    localStorage.setItem(STORAGE_KEY, key);
    setAuthKey(key);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setAuthKey('');
  }, []);

  const value = useMemo(
    () => ({
      authKey,
      isAuthenticated: Boolean(authKey),
      login,
      logout,
    }),
    [authKey, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
