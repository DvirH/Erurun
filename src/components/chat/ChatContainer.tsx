"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { ChatMessage } from "./ChatMessage";
import { FileUploadZone } from "./FileUploadZone";
import { useChat } from "@/hooks/useChat";
import { Scale, RotateCcw, AlertTriangle } from "lucide-react";
import { LEGAL_DISCLAIMER } from "@/lib/constants";

export function ChatContainer() {
  const {
    messages,
    phase,
    fineData,
    isLoading,
    handleContactSubmit,
    handleFileUpload,
    handleConfirmData,
    handleEvidenceSubmit,
    handlePaymentComplete,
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
    <div className="flex flex-col h-screen max-w-4xl mx-auto">
      {/* Header */}
      <header className="relative px-5 py-4 bg-gradient-to-l from-primary/10 via-primary/5 to-transparent border-b border-border/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary text-primary-foreground shadow-md shadow-primary/25">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-foreground">
                ערעורון
              </h1>
              <p className="text-xs text-muted-foreground">
                ערעור חכם על דוחות תנועה
              </p>
            </div>
          </div>
          {phase === "done" && (
            <Button
              variant="outline"
              size="sm"
              onClick={reset}
              className="gap-1.5 shadow-sm"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              ערעור חדש
            </Button>
          )}
        </div>
      </header>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 sm:px-6">
        <div className="flex flex-col gap-4 py-5">
          {messages.map((msg) => (
            <ChatMessage
              key={msg.id}
              message={msg}
              onConfirm={
                phase === "confirm" ? handleConfirmData : undefined
              }
              onContactSubmit={
                phase === "contact" ? handleContactSubmit : undefined
              }
              onEvidenceSubmit={
                phase === "evidence" ? handleEvidenceSubmit : undefined
              }
              onPaymentComplete={
                phase === "payment" ? handlePaymentComplete : undefined
              }
              isStreaming={
                msg.contentType === "appeal" && phase === "appealing"
              }
              disabled={isLoading}
              fineData={fineData}
            />
          ))}
        </div>

        {/* Upload zone */}
        {showUpload && (
          <div className="pb-5">
            <FileUploadZone
              onFileSelect={handleFileUpload}
              disabled={isLoading}
            />
          </div>
        )}
      </div>

      {/* Legal disclaimer */}
      <footer className="border-t border-border/40 px-5 py-2.5 bg-muted/30">
        <p className="text-[10px] leading-relaxed text-muted-foreground text-center flex items-start justify-center gap-1.5">
          <AlertTriangle className="w-3 h-3 flex-shrink-0 mt-0.5" />
          <span>{LEGAL_DISCLAIMER}</span>
        </p>
      </footer>
    </div>
  );
}
