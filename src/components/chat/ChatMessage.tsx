"use client";

import type { ChatMessage as ChatMessageType } from "@/lib/types";
import { FineDataCard } from "./FineDataCard";
import { AppealResponse } from "./AppealResponse";
import { ContactForm } from "./ContactForm";
import { PaymentDialog } from "./PaymentDialog";
import { EvidenceUpload } from "./EvidenceUpload";
import { FileText, Scale } from "lucide-react";
import type { FineData } from "@/lib/types";

interface ChatMessageProps {
  message: ChatMessageType;
  onConfirm?: (data: FineData, evidence: string) => void;
  onContactSubmit?: (email: string) => void;
  onEvidenceSubmit?: (files: File[]) => void;
  onPaymentComplete?: () => void;
  isStreaming?: boolean;
  disabled?: boolean;
  fineData?: FineData | null;
}

function AssistantAvatar() {
  return (
    <div className="flex-shrink-0 w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center mt-0.5">
      <Scale className="w-3.5 h-3.5 text-primary" />
    </div>
  );
}

export function ChatMessage({
  message,
  onConfirm,
  onContactSubmit,
  onEvidenceSubmit,
  onPaymentComplete,
  isStreaming = false,
  disabled = false,
  fineData,
}: ChatMessageProps) {
  const isUser = message.role === "user";

  if (message.contentType === "loading") {
    return (
      <div className="flex items-start gap-2.5">
        <AssistantAvatar />
        <div className="chat-bubble-assistant">
          <p className="text-sm mb-2.5 text-muted-foreground">{message.content}</p>
          <div className="flex items-center gap-1.5 py-1">
            <div className="loading-dot w-2 h-2 rounded-full bg-primary/60" />
            <div className="loading-dot w-2 h-2 rounded-full bg-primary/60" />
            <div className="loading-dot w-2 h-2 rounded-full bg-primary/60" />
          </div>
        </div>
      </div>
    );
  }

  if (message.contentType === "contact-form" && onContactSubmit) {
    return (
      <div className="flex items-start gap-2.5">
        <AssistantAvatar />
        <div className="mr-auto ml-0 max-w-[92%]">
          <ContactForm onSubmit={onContactSubmit} disabled={disabled} />
        </div>
      </div>
    );
  }

  if (message.contentType === "evidence-upload" && onEvidenceSubmit) {
    return (
      <div className="flex items-start gap-2.5">
        <AssistantAvatar />
        <div className="mr-auto ml-0 max-w-[92%]">
          <EvidenceUpload onSubmit={onEvidenceSubmit} disabled={disabled} />
        </div>
      </div>
    );
  }

  if (message.contentType === "payment" && onPaymentComplete) {
    return (
      <div className="flex items-start gap-2.5">
        <AssistantAvatar />
        <div className="mr-auto ml-0 max-w-[92%]">
          <PaymentDialog onPay={onPaymentComplete} disabled={disabled} />
        </div>
      </div>
    );
  }

  if (message.contentType === "file") {
    return (
      <div className="chat-bubble-user">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 opacity-80" />
          <span className="text-sm font-medium">{message.fileName}</span>
        </div>
      </div>
    );
  }

  if (message.contentType === "fine-data" && message.fineData && onConfirm) {
    return (
      <div className="flex items-start gap-2.5">
        <AssistantAvatar />
        <div className="mr-auto ml-0 max-w-[92%] space-y-2">
          <p className="text-sm text-muted-foreground px-1">{message.content}</p>
          <FineDataCard
            fineData={message.fineData}
            onConfirm={onConfirm}
            disabled={disabled}
          />
        </div>
      </div>
    );
  }

  if (message.contentType === "appeal") {
    return (
      <div className="flex items-start gap-2.5">
        <AssistantAvatar />
        <div className="mr-auto ml-0 w-full">
          <AppealResponse content={message.content} isStreaming={isStreaming} fineData={fineData ?? undefined} />
        </div>
      </div>
    );
  }

  // Default text message
  if (isUser) {
    return (
      <div className="chat-bubble-user">
        <p className="text-sm whitespace-pre-wrap leading-relaxed">{message.content}</p>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-2.5">
      <AssistantAvatar />
      <div className="chat-bubble-assistant">
        <p className="text-sm whitespace-pre-wrap leading-relaxed">{message.content}</p>
      </div>
    </div>
  );
}
