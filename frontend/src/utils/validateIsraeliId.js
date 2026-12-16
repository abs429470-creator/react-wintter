// ולידציה של תעודת זהות ישראלית.
// 1. בדיוק 9 ספרות.
// 2. ספרת ביקורת: לכל ספרה, מכפילים ב-1 או 2 לסירוגין,
//    אם התוצאה דו-ספרתית — מחברים את ספרותיה. הסכום חייב להתחלק ב-10.
export function validateIsraeliId(rawId) {
  const id = String(rawId ?? '').trim();

  if (!/^\d{9}$/.test(id)) return false;

  let sum = 0;
  for (let i = 0; i < 9; i += 1) {
    let digit = Number(id[i]) * (i % 2 === 0 ? 1 : 2);
    if (digit > 9) digit -= 9; // שקול לחיבור שתי הספרות (למשל 14 -> 5)
    sum += digit;
  }

  return sum % 10 === 0;
}
