"use client";

import { useState, useCallback, useRef } from "react";
import { nanoid } from "nanoid";
import type { ChatMessage, ChatPhase, FineData, EvidenceAttachment } from "@/lib/types";

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      // Strip data URL prefix to get raw base64
      resolve(result.split(",")[1]);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: nanoid(),
      role: "assistant",
      contentType: "text",
      content:
        "שלום! אני ערעורון\nאעזור לך לנסח ערעור מקצועי על דו\"ח תנועה.\nכדי להתחיל, אנא הזן/י את כתובת האימייל שלך.",
    },
    {
      id: nanoid(),
      role: "assistant",
      contentType: "contact-form",
      content: "",
    },
  ]);
  const [phase, setPhase] = useState<ChatPhase>("contact");
  const [fineData, setFineData] = useState<FineData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  // Store confirmed data + evidence for after payment
  const pendingAppeal = useRef<{
    data: FineData;
    evidence: string;
    attachments: EvidenceAttachment[];
  } | null>(null);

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

  const handleContactSubmit = useCallback(
    (email: string) => {
      setUserEmail(email);

      addMessage({
        role: "user",
        contentType: "text",
        content: email,
      });

      addMessage({
        role: "assistant",
        contentType: "text",
        content: "תודה! כעת העלה/י תמונה או PDF של דו\"ח התנועה.",
      });

      setPhase("upload");
    },
    [addMessage]
  );

  const handleFileUpload = useCallback(
    async (file: File) => {
      addMessage({
        role: "user",
        contentType: "file",
        content: file.name,
        fileName: file.name,
      });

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
        if (userEmail) {
          formData.append("email", userEmail);
        }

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
    [addMessage, updateMessage, userEmail]
  );

  const handleConfirmData = useCallback(
    (confirmedData: FineData, evidence: string) => {
      setFineData(confirmedData);

      addMessage({
        role: "user",
        contentType: "text",
        content: evidence
          ? `אישרתי את הנתונים. טענות נוספות: ${evidence}`
          : "אישרתי את הנתונים.",
      });

      // Store data + text evidence; attachments will be added in evidence phase
      pendingAppeal.current = { data: confirmedData, evidence, attachments: [] };

      addMessage({
        role: "assistant",
        contentType: "text",
        content: "אם יש ברשותך תמונות מהמקום, צילומי מסך או מסמכים נוספים שיכולים לתמוך בערעור — זה הזמן להוסיף אותם.",
      });

      addMessage({
        role: "assistant",
        contentType: "evidence-upload",
        content: "",
      });

      setPhase("evidence");
    },
    [addMessage]
  );

  const handleEvidenceSubmit = useCallback(
    async (files: File[]) => {
      if (files.length > 0) {
        addMessage({
          role: "user",
          contentType: "text",
          content: `הועלו ${files.length} ${files.length === 1 ? "קובץ" : "קבצים"} כראיות נוספות`,
        });

        // Convert files to base64 and store
        const attachments: EvidenceAttachment[] = await Promise.all(
          files.map(async (file) => ({
            base64: await fileToBase64(file),
            mimeType: file.type,
            name: file.name,
          }))
        );

        if (pendingAppeal.current) {
          pendingAppeal.current.attachments = attachments;
        }
      } else {
        addMessage({
          role: "user",
          contentType: "text",
          content: "ממשיך ללא קבצים נוספים",
        });
      }

      addMessage({
        role: "assistant",
        contentType: "payment",
        content: "",
      });

      setPhase("payment");
    },
    [addMessage]
  );

  const handlePaymentComplete = useCallback(async () => {
    if (!pendingAppeal.current) return;

    const { data, evidence, attachments } = pendingAppeal.current;
    pendingAppeal.current = null;

    addMessage({
      role: "user",
      contentType: "text",
      content: "התשלום בוצע בהצלחה",
    });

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
        body: JSON.stringify({ fineData: data, evidence, attachments }),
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
  }, [addMessage, updateMessage]);

  const reset = useCallback(() => {
    setMessages([
      {
        id: nanoid(),
        role: "assistant",
        contentType: "text",
        content:
          "שלום! אני ערעורון\nאעזור לך לנסח ערעור מקצועי על דו\"ח תנועה.\nכדי להתחיל, אנא הזן/י את כתובת האימייל שלך.",
      },
      {
        id: nanoid(),
        role: "assistant",
        contentType: "contact-form",
        content: "",
      },
    ]);
    setPhase("contact");
    setFineData(null);
    setIsLoading(false);
    setUserEmail(null);
    pendingAppeal.current = null;
  }, []);

  return {
    messages,
    phase,
    fineData,
    isLoading,
    userEmail,
    handleContactSubmit,
    handleFileUpload,
    handleConfirmData,
    handleEvidenceSubmit,
    handlePaymentComplete,
    reset,
  };
}
