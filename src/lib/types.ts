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
  | "upload"
  | "extracting"
  | "confirm"
  | "evidence"
  | "appealing"
  | "done";

export type MessageContentType =
  | "text"
  | "file"
  | "fine-data"
  | "appeal"
  | "loading";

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
