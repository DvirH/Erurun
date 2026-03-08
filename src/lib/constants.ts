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
7. Draft a formal, professional appeal letter in Hebrew addressed to the relevant authority

The appeal letter should be structured as follows:
- Header with recipient details (the municipality/authority)
- Reference line with fine number and date
- Opening paragraph stating the intent to appeal
- Body paragraphs with legal arguments, referencing specific law sections
- Request for cancellation or reduction of the fine
- Closing with sender details placeholder

Write the entire appeal in Hebrew. Use formal legal language. Format the output in markdown.`;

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

export const ACCEPTED_FILE_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
];
