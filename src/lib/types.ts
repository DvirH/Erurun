export interface FineData {
  lastPaymentDate: string | null;
  municipalyName: string | null;
  fineNumber: string | null;
  printDate: string | null;
  datetimeOfViolation: string | null;
  ToName: string | null;
  IdNumber: string | null;
  plateNumber: string | null;
  currentAmount: string | null;
  ReasonOfViolation: string | null;
  ClauseOfViolation: string | null;
}

export type ChatPhase =
  | "contact"
  | "upload"
  | "extracting"
  | "confirm"
  | "evidence"
  | "payment"
  | "appealing"
  | "done";

export type MessageContentType =
  | "text"
  | "file"
  | "fine-data"
  | "appeal"
  | "loading"
  | "contact-form"
  | "evidence-upload"
  | "payment";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  contentType: MessageContentType;
  content: string;
  fineData?: FineData;
  fileName?: string;
}

export interface UploadedFile {
  base64: string;
  mimeType: string;
  name: string;
}

export interface EvidenceAttachment {
  base64: string;
  mimeType: string;
  name: string;
}
