/**
 * services/index.js — הקובץ היחיד שמדבר עם השרת.
 *
 * ============================================================================
 * המטרה
 * ============================================================================
 * כל קריאת רשת של האתר (GET / POST / PUT / PATCH / DELETE) עוברת דרך הקובץ
 * הזה. הקומפוננטות (הדפים) לא מכירות את השרת, את הכתובת שלו, את ה-header
 * שנדרש, או את מבנה השגיאות שהוא מחזיר. הן קוראות לפונקציה פשוטה כמו
 * students.list(), ומקבלות מערך או שגיאה.
 *
 * ----------------------------------------------------------------------------
 * למה קובץ אחד?
 * ----------------------------------------------------------------------------
 *   • מקור אמת יחיד לכתובת, למפתח האימות ולכל הנתיבים.
 *   • כשמשהו משתנה בשרת (פורט, header, מבנה תשובה) — משנים במקום אחד בלבד.
 *   • הקומפוננטות נשארות "תצוגה בלבד" — התקשורת מרוכזת.
 *
 * ============================================================================
 * שלוש שכבות פנימיות
 * ============================================================================
 *   1. תצורה:   const BASE_URL / currentAuthKey / setAuthKey()
 *   2. תקשורת:  request() — fetch, headers, JSON, בדיקת סטטוס, שגיאה אחידה
 *   3. API:     students.* / courses.* / enrollment.* / health()
 *
 * ----------------------------------------------------------------------------
 * על הקובץ api-client.js שבשורש התיקייה
 * ----------------------------------------------------------------------------
 * הקובץ api-client.js הוא *תיעוד* של מבנה השרת — הוא מתאר את הנתיבים,
 * ה-header בשם auth-key, את מבנה השגיאות ({ error, ... }) ואת שיטת ה-HTTP
 * של כל פעולה. הוא *אינו* משמש כקוד: אין כאן import ממנו, והוא לא נקרא
 * בזמן ריצה. הקובץ הזה עצמאי לחלוטין, ומגדיר את מה שהוא צריך (ApiError,
 * BASE_URL, request) בעצמו.
 *
 * ============================================================================
 * מבנה התשובות של השרת (לפי התיעוד)
 * ============================================================================
 *   • הצלחה (GET/POST/PATCH/PUT): JSON — לרוב אובייקט או מערך.
 *   • מחיקה מוצלחת (DELETE):     גוף ריק (204) — לכן request() קורא text()
 *                                 ומטפל בגוף ריק כ-null.
 *   • שגיאה:                      { error: "..." , ...פרטים }  + סטטוס HTTP.
 *
 *   סטטוסים נפוצים:
 *     0   — כשל רשת (השרת לא זמין / חסום / CORS)
 *     401 — מפתח האימות חסר או שגוי
 *     404 — הנתיב/הפריט לא נמצא
 *     422 — ולידציה של השרת נכשלה
 *     500 — שגיאה פנימית בשרת
 */

// ────────────────────────────── 1. תצורה ──────────────────────────────

//שמירת כתובת השרת מקובץ משתני סביבה או ברירת מחדל
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

//אוביקט שגיאה, למה נועד? 
export class ApiError extends Error {
  /**
   * @param {number} status  סטטוס HTTP, או 0 לכשל רשת
   * @param {string} message הודעה להצגה
   * @param {object} details שדות נוספים שהשרת החזיר ({ error } מופרד מהם)
   */
  constructor(status, message, details = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

//שליפת המפתח מקובץ הסודות - אם אין מפתח, נכניס מחרוזת ריקה
let currentAuthKey = import.meta.env.VITE_AUTH_KEY || '';

//פונקציה שמקבלת מפתח(אם אין בקובץ משתני הסביבה) ושומרת אותו
 /**
 * @param {string | null | undefined} key
 **/
export function setAuthKey(key) {
  currentAuthKey = key || '';
}

// ───────────────────────────── 2. תקשורת ─────────────────────────────

/**
 * פונקציה א-סינכרונית שמבצעת בפועל את כל הקריאות שרת - כל קריאות השרת יוצאות רק ממנה
 * @param {string} path   נתיב יחסי לשרת, למשל '/students' או '/students/123'
 * @param {object} [options]
 * @param {string} [options.method='GET'] אחת מהשיטות: GET/POST/PUT/PATCH/DELETE
 * @param {object} [options.body]         אובייקט שיומר ל-JSON; לא נשלח ל-GET/DELETE
 * @returns {Promise<any>} גוף התשובה המפוענח (JSON), או null לגוף ריק (204)
 *
 * זורק שגיאה לפי האוביקט השוגדר למעלה בכל כשל:
 *   • 401 - אם אין מפתח בכלל (עצירה מקומית, בלי לפנות לשרת)
 *   •  בכשל רשת - אם לא הצלחנו לגשת לשרת בכלל - 0
 *   • הסטטוס שחזר  מהשרת (404, 422, 500...) עם ההודעה שלו
 */
async function request(path, { method = 'GET', body } = {}) {
  // הגנה מוקדמת: אין טעם לפנות לשרת בלי מפתח — השרת יאשים כל בקשה כזו.
  if (!currentAuthKey) {
    throw new ApiError(401, 'לא מוגדר מפתח אימות. יש להתחבר מחדש.');
  }

  const headers = { 'auth-key': currentAuthKey };
  // Content-Type נדרש רק כשיש body (POST/PUT/PATCH).
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
//הגדרת אוביקט תשובה
  let response;
  try {
    //שליחת בקשה לשרת עם הנתונים שקיבלנו כפרמטרים לפונקציה
    response = await fetch(`${BASE_URL}${path}`, {//כתובת יחסית
      method,//סוג הבקשה
      headers,//כותרת הבקשה
      // body רק לסוגי בקשות שיש להם פרמטרים לשלוח לשרת.
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (networkErr) {
    // זורק רק בכשל רשת (שרת כבוי, חסימה, CORS) — סטטוס 0 , לא על שגיאות שהשרת זרק
       throw new ApiError(0, 'לא ניתן להתחבר לשרת. בדקו שהוא פועל.', {
      cause: networkErr.message,
    });
  }
 // ממירים את התשוב מהשרת לטקסט גולמי כדי למנוע זריקת שגיאה כשחוזר גוף ריק(כמו במחיקה)
  const text = await response.text();
  //ממירים את הטקסט לאוביקט ע"י פונקציה שכתובה בהמשך כדי שנוכל להתעסק איתו
  const data = text ? safeParse(text) : null;
 
//אם גוף התשובה הכיל שגיאה
  if (!response.ok) {
    //אם חזר מסר מהשרת - נקח אותו, אם לא - נזרוק שגיאה גנרית עם הסטטוס שחזר
    const message = data?.error || `שגיאת שרת (${response.status})`;
    // מחלקים את גוף התשובה לשגיאה ולפרטי השגיאה כדי שנוכל ליצור אוביקט עם פרטי השגיאה
    const { error, ...details } = data || {};
    //זריקת השגיאה ע"י האוביקט שהגדרנו
    throw new ApiError(response.status, message, details);
  }
//אם אין שגיאה - נחזיר את גוף התשובה למי ששלח את הקריאה
  return data;
}

//פונקציה שמקבלת טקסט ומחזירה אוביקט
 /**
 * @param {string} text
 * @returns {any}
 */
function safeParse(text) {
  try {
    return JSON.parse(text);//אם הטקסט שהתקבל הוא json נחזיר אוביקט
  } catch {
    return { error: text };//אם הוא לא אוביקט - נחזיר אוביקט שגיאה אם הטקסט, גם טקסט כזה נחשב לשגיאה שצריכה לקפוץ
  }
}

// ───────────────────────────── 3. API ─────────────────────────────
// כל נתיב מוגן ב-header auth-key באופן אוטומטי דרך request().
// encodeURIComponent מגן על מזהה שמכיל תווים מיוחדים.

/**
 * סטודנטים — CRUD מלא + הקורסים של סטודנט.
 *
 *   list()            GET    /students                     → מערך סטודנטים
 *   getById(id)       GET    /students/:id                 → סטודנט אחד
 *   create(data)      POST   /students                     → הסטודנט עם id מהשרת
 *   replace(id,data)  PUT    /students/:id                 → החלפה מלאה (כל השדות)
 *   update(id,data)   PATCH  /students/:id                 → עדכון חלקי
 *   remove(id)        DELETE /students/:id                 → גוף ריק
 *   getCourses(id)    GET    /students/:id/courses         → מערך קורסים
 *
 * שדות סטודנט: fullName, birthDate, id (ת.ז ישראלית תקינה וייחודית).
 */
export const students = {
  list: () => request('/students'),
  getById: (id) => request(`/students/${encodeURIComponent(id)}`),
  create: (data) => request('/students', { method: 'POST', body: data }),
  replace: (id, data) =>
    request(`/students/${encodeURIComponent(id)}`, { method: 'PUT', body: data }),
  update: (id, data) =>
    request(`/students/${encodeURIComponent(id)}`, { method: 'PATCH', body: data }),
  remove: (id) => request(`/students/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  getCourses: (studentId) =>
    request(`/students/${encodeURIComponent(studentId)}/courses`),
};

/**
 * קורסים — CRUD מלא + הסטודנטים של קורס.
 *
 *   list()            GET    /courses                      → מערך קורסים
 *   getById(id)       GET    /courses/:id                  → קורס אחד
 *   create(data)      POST   /courses                      → הקורס עם id מהשרת
 *   replace(id,data)  PUT    /courses/:id                  → החלפה מלאה
 *   update(id,data)   PATCH  /courses/:id                  → עדכון חלקי
 *   remove(id)        DELETE /courses/:id                  → גוף ריק
 *   getStudents(id)   GET    /courses/:id/students         → מערך סטודנטים
 *
 * שדות קורס: name, description.
 */
export const courses = {
  list: () => request('/courses'),
  getById: (id) => request(`/courses/${encodeURIComponent(id)}`),
  create: (data) => request('/courses', { method: 'POST', body: data }),
  replace: (id, data) =>
    request(`/courses/${encodeURIComponent(id)}`, { method: 'PUT', body: data }),
  update: (id, data) =>
    request(`/courses/${encodeURIComponent(id)}`, { method: 'PATCH', body: data }),
  remove: (id) => request(`/courses/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  getStudents: (courseId) =>
    request(`/courses/${encodeURIComponent(courseId)}/students`),
};

/**
 * רישום לקורסים — קשר בין סטודנט לקורס.
 *
 *   enroll(studentId, courseId)   POST   /students/:sId/courses/:cId  → רישום
 *   unenroll(studentId, courseId) DELETE /students/:sId/courses/:cId  → ביטול רישום
 *   courseStudents(courseId)      GET    /courses/:cId/students       → סטודנטים בקורס
 */
export const enrollment = {
  enroll: (studentId, courseId) =>
    request(
      `/students/${encodeURIComponent(studentId)}/courses/${encodeURIComponent(courseId)}`,
      { method: 'POST' },
    ),
  unenroll: (studentId, courseId) =>
    request(
      `/students/${encodeURIComponent(studentId)}/courses/${encodeURIComponent(courseId)}`,
      { method: 'DELETE' },
    ),
  courseStudents: (courseId) =>
    request(`/courses/${encodeURIComponent(courseId)}/students`),
};

//בדיקה אם השרת עובד ותקין
export async function health() {
  try {
    const res = await fetch(`${BASE_URL}/`);
    return res.ok ? await res.json() : { status: 'down', code: res.status };
  } catch {
    return { status: 'down', code: 0 };
  }
}

//פונקציות ליצוא מתוך הקובץ
export default { students, courses, enrollment, health, setAuthKey, ApiError };
