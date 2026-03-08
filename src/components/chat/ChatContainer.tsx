"use client";

import { useEffect, useRef } from "react";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { ChatMessage } from "./ChatMessage";
import { FileUploadZone } from "./FileUploadZone";
import { useChat } from "@/hooks/useChat";

export function ChatContainer() {
  const {
    messages,
    phase,
    isLoading,
    handleFileUpload,
    handleConfirmAndAppeal,
    reset,
  } = useChat();

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const showUpload = phase === "upload" && !isLoading;

  return (
    <div className="flex flex-col h-screen max-w-2xl mx-auto">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3 border-b">
        <div>
          <h1 className="text-lg font-bold">ערעורון</h1>
          <p className="text-xs text-muted-foreground">
            ערעור חכם על דוחות תנועה
          </p>
        </div>
        {phase === "done" && (
          <Button variant="outline" size="sm" onClick={reset}>
            ערעור חדש
          </Button>
        )}
      </header>

      <Separator />

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4">
        <div className="flex flex-col gap-3 py-4">
          {messages.map((msg) => (
            <ChatMessage
              key={msg.id}
              message={msg}
              onConfirm={
                phase === "confirm" ? handleConfirmAndAppeal : undefined
              }
              isStreaming={
                msg.contentType === "appeal" && phase === "appealing"
              }
              disabled={isLoading}
            />
          ))}
        </div>

        {/* Upload zone at the bottom when in upload phase */}
        {showUpload && (
          <div className="pb-4">
            <FileUploadZone
              onFileSelect={handleFileUpload}
              disabled={isLoading}
            />
          </div>
        )}
      </div>
    </div>
  );
}
