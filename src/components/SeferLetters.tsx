// Faint Hebrew text behind a dark hero (Rambam, Hilchos Yesodei HaTorah 1:1),
// the same motif TorahRecordings.com uses.
const TEXT =
  "יסוד היסודות ועמוד החכמות לידע שיש שם מצוי ראשון והוא ממציא כל נמצא וכל הנמצאים משמים וארץ ומה ביניהם לא נמצאו אלא מאמתת המצאו ואם יעלה על הדעת שהוא אינו מצוי אין דבר אחר יכול להמצאות ואם יעלה על הדעת שאין כל הנמצאים מלבדו מצויים הוא לבדו יהיה מצוי ולא יבטל הוא לבטולם שכל הנמצאים צריכין לו והוא ברוך הוא אינו צריך להם ולא לאחד מהם לפיכך אין אמתתו כאמתת אחד מהם ";

export function SeferLetters() {
  return (
    <div className="sefer-letters" aria-hidden="true" dir="rtl">
      {TEXT.repeat(4)}
    </div>
  );
}
