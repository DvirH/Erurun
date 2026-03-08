"use client";

import { useState, useCallback } from "react";
import { nanoid } from "nanoid";
import type { ChatMessage, ChatPhase, FineData } from "@/lib/types";

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: nanoid(),
      role: "assistant",
      contentType: "text",
      content:
        "שלום! אני ערעורון 🏛️\nהעלה/י תמונה או PDF של דו\"ח התנועה ואעזור לך לנסח ערעור מקצועי.",
    },
  ]);
  const [phase, setPhase] = useState<ChatPhase>("upload");
  const [fineData, setFineData] = useState<FineData | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const addMessage = useCallback((msg: Omit<ChatMessage, "id">) => {
    const message = { ...msg, id: nanoid() };
    setMessages((prev) => [...prev, message]);
    return message.id;
  }, []);

  const updateMessage = useCallback((id: string, updates: Partial<ChatMessage>) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, ...updates } : m))
    );
  }, []);

  const handleFileUpload = useCallback(
    async (file: File) => {
      // Add user message with file
      addMessage({
        role: "user",
        contentType: "file",
        content: file.name,
        fileName: file.name,
      });

      // Add loading message
      const loadingId = addMessage({
        role: "assistant",
        contentType: "loading",
        content: "מנתח את הדו\"ח...",
      });

      setPhase("extracting");
      setIsLoading(true);

      try {
        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch("/api/extract", {
          method: "POST",
          body: formData,
        });

        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || "Extraction failed");
        }

        const data = await res.json();
        setFineData(data.fineData);

        // Replace loading with fine data card
        updateMessage(loadingId, {
          contentType: "fine-data",
          content: "נתוני הדו\"ח חולצו בהצלחה. אנא בדוק/י את הפרטים:",
          fineData: data.fineData,
        });

        setPhase("confirm");
      } catch (error) {
        updateMessage(loadingId, {
          contentType: "text",
          content: `שגיאה בחילוץ נתונים: ${error instanceof Error ? error.message : "שגיאה לא ידועה"}`,
        });
        setPhase("upload");
      } finally {
        setIsLoading(false);
      }
    },
    [addMessage, updateMessage]
  );

  const handleConfirmAndAppeal = useCallback(
    async (confirmedData: FineData, evidence: string) => {
      setFineData(confirmedData);

      // User confirmation message
      addMessage({
        role: "user",
        contentType: "text",
        content: evidence
          ? `אישרתי את הנתונים. טענות נוספות: ${evidence}`
          : "אישרתי את הנתונים. אנא נסח ערעור.",
      });

      // Streaming appeal message
      const appealId = addMessage({
        role: "assistant",
        contentType: "appeal",
        content: "",
      });

      setPhase("appealing");
      setIsLoading(true);

      try {
        const res = await fetch("/api/appeal", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ fineData: confirmedData, evidence }),
        });

        if (!res.ok) {
          throw new Error("Failed to generate appeal");
        }

        const reader = res.body?.getReader();
        if (!reader) throw new Error("No reader available");

        const decoder = new TextDecoder();
        let accumulated = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          accumulated += decoder.decode(value, { stream: true });
          updateMessage(appealId, { content: accumulated });
        }

        setPhase("done");
      } catch (error) {
        updateMessage(appealId, {
          contentType: "text",
          content: `שגיאה ביצירת הערעור: ${error instanceof Error ? error.message : "שגיאה לא ידועה"}`,
        });
        setPhase("confirm");
      } finally {
        setIsLoading(false);
      }
    },
    [addMessage, updateMessage]
  );

  const reset = useCallback(() => {
    setMessages([
      {
        id: nanoid(),
        role: "assistant",
        contentType: "text",
        content:
          "שלום! אני ערעורון 🏛️\nהעלה/י תמונה או PDF של דו\"ח התנועה ואעזור לך לנסח ערעור מקצועי.",
      },
    ]);
    setPhase("upload");
    setFineData(null);
    setIsLoading(false);
  }, []);

  return {
    messages,
    phase,
    fineData,
    isLoading,
    handleFileUpload,
    handleConfirmAndAppeal,
    reset,
  };
}
