"use client";

import type { ChatMessage as ChatMessageType } from "@/lib/types";
import { FineDataCard } from "./FineDataCard";
import { AppealResponse } from "./AppealResponse";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import type { FineData } from "@/lib/types";

interface ChatMessageProps {
  message: ChatMessageType;
  onConfirm?: (data: FineData, evidence: string) => void;
  isStreaming?: boolean;
  disabled?: boolean;
}

export function ChatMessage({
  message,
  onConfirm,
  isStreaming = false,
  disabled = false,
}: ChatMessageProps) {
  const isUser = message.role === "user";

  if (message.contentType === "loading") {
    return (
      <div className="chat-bubble-assistant space-y-2">
        <p className="text-sm">{message.content}</p>
        <div className="space-y-1.5">
          <Skeleton className="h-3 w-[80%]" />
          <Skeleton className="h-3 w-[60%]" />
          <Skeleton className="h-3 w-[70%]" />
        </div>
      </div>
    );
  }

  if (message.contentType === "file") {
    return (
      <div className="chat-bubble-user">
        <div className="flex items-center gap-2">
          <span className="text-lg">📎</span>
          <span className="text-sm">{message.fileName}</span>
        </div>
      </div>
    );
  }

  if (message.contentType === "fine-data" && message.fineData && onConfirm) {
    return (
      <div className="mr-auto ml-0 max-w-[90%] space-y-2">
        <p className="text-sm text-muted-foreground px-1">{message.content}</p>
        <FineDataCard
          fineData={message.fineData}
          onConfirm={onConfirm}
          disabled={disabled}
        />
      </div>
    );
  }

  if (message.contentType === "appeal") {
    return (
      <div className="chat-bubble-assistant">
        <AppealResponse content={message.content} isStreaming={isStreaming} />
      </div>
    );
  }

  // Default text message
  return (
    <div className={isUser ? "chat-bubble-user" : "chat-bubble-assistant"}>
      <p className="text-sm whitespace-pre-wrap">{message.content}</p>
      {message.role === "assistant" && message.contentType === "text" && (
        <Badge variant="secondary" className="mt-1.5 text-[10px]">
          ערעורון
        </Badge>
      )}
    </div>
  );
}
