"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Button } from "@/components/ui/button";

interface AppealResponseProps {
  content: string;
  isStreaming: boolean;
}

export function AppealResponse({ content, isStreaming }: AppealResponseProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-2">
      <div className={`appeal-markdown ${isStreaming ? "streaming-cursor" : ""}`}>
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
      </div>
      {!isStreaming && content && (
        <Button
          variant="outline"
          size="sm"
          onClick={handleCopy}
          className="text-xs"
        >
          {copied ? "הועתק!" : "העתק ערעור"}
        </Button>
      )}
    </div>
  );
}
