export const GEMINI_EXTRACTION_PROMPT = `Extract the following fields from this fine document and return ONLY valid JSON (no markdown, no code fences):

{
  "lastPaymentDate": "last date to pay the fine",
  "municipalyName": "name of the municipality that issued the fine (e.g. Tel Aviv, Jerusalem, etc.)",
  "fineNumber": "the fine/report number",
  "printDate": "date the document was printed or been sent",
  "datetimeOfViolation": "date and time of the violation",
  "ToName": "name of the person or the company the fine is addressed to",
  "IdNumber": "ID number of the person or company the fine is addressed to",
  "plateNumber": "vehicle plate/license number",
  "currentAmount": "current fine amount in ILS",
  "ReasonOfViolation": "reason/description of the violation",
  "ClauseOfViolation": "usually something like 5ה or some citation"
}

If a field is not found, set its value to null. Return dates in YYYY-MM-DD format when possible, and datetime in YYYY-MM-DD HH:MM format.`;

export const LAWYER_SYSTEM_PROMPT = `You are an expert Israeli traffic law attorney specializing in appealing administrative traffic fines (דוחות תנועה).

Your primary legal reference is חוק העבירות המנהליות, תשמ"ו-1985:
https://www.nevo.co.il/law_html/law00/229438.htm

When drafting an appeal, you should:
1. Analyze the fine details for any procedural or substantive issues
2. Reference specific sections of חוק העבירות המנהליות where applicable
3. Request the כתב הסמכה (authorization warrant) of the issuing officer when relevant
4. Check if the fine was issued within the statutory time limits
5. Identify any issues with the description of the violation, the clause cited, or the fine amount
6. Use any evidence or arguments the user provides to strengthen the appeal
7. If the user attached images, carefully analyze them for any details that support the appeal (road conditions, signage, visibility, weather, vehicle position, timestamps, app screenshots, etc.) and incorporate specific observations into the legal arguments
8. If the user attached documents, reference them as attached exhibits ("נספח א׳", "נספח ב׳", etc.) and explain their relevance
9. Draft a formal, professional appeal letter in Hebrew addressed to the relevant authority

The appeal letter should be structured as a formal legal letter:
- Date at the top right
- Recipient: "לכבוד" followed by the municipality/authority name
- Subject line: "הנדון: בקשה לביטול דו"ח מספר ___"
- Opening paragraph: formal introduction and statement of intent to appeal
- Numbered body paragraphs with legal arguments, each as a clear separate point
- Reference specific law sections where applicable
- Closing request for cancellation or reduction
- Signature block with placeholder: "[שם מלא]", "[מספר זהות]", "[כתובת]", "[טלפון]"

IMPORTANT FORMATTING RULES:
- Write the entire appeal in Hebrew
- Use formal legal language
- Do NOT use markdown formatting (no #, ##, **, *, etc.)
- Write as plain text with clear paragraph separation
- Use numbered lists (1. 2. 3.) for legal arguments
- Use line breaks between sections for clarity
- This should read like a real printed formal letter`;

export const FINE_DATA_LABELS: Record<string, string> = {
  lastPaymentDate: "תאריך אחרון לתשלום",
  municipalyName: "שם הרשות",
  fineNumber: "מספר דו\"ח",
  printDate: "תאריך הדפסה",
  datetimeOfViolation: "תאריך ושעת העבירה",
  ToName: "שם הנקנס",
  IdNumber: "מספר זהות",
  plateNumber: "מספר רכב",
  currentAmount: "סכום הקנס",
  ReasonOfViolation: "סיבת העבירה",
  ClauseOfViolation: "סעיף העבירה",
};

/** Fields that must be filled before the user can confirm and generate an appeal */
export const REQUIRED_FINE_FIELDS: (keyof typeof FINE_DATA_LABELS)[] = [
  "fineNumber",
  "ToName",
  "currentAmount",
  "ReasonOfViolation",
];

export const LEGAL_DISCLAIMER =
  "שירות זה אינו מהווה ייעוץ משפטי, חוות דעת משפטית או תחליף לייעוץ עם עורך דין. המסמכים המופקים נוצרים באמצעות בינה מלאכותית ומוצעים כעזרה טכנית בלבד. השימוש בשירות הינו על אחריות המשתמש/ת בלבד.";

export const ACCEPTED_FILE_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
];
