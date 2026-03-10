"use client";

import { useState, useMemo, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Copy, Check, Download, FileDown, UserPen } from "lucide-react";
import type { FineData } from "@/lib/types";

interface AppealResponseProps {
  content: string;
  isStreaming: boolean;
  fineData?: FineData;
}

const PLACEHOLDER_LABELS: Record<string, string> = {
  "[שם מלא]": "שם מלא",
  "[מספר זהות]": "מספר זהות",
  "[כתובת]": "כתובת",
  "[טלפון]": "טלפון",
  "[חתימה]": "חתימה",
  "[תאריך]": "תאריך",
  "[אימייל]": "אימייל",
  "[דוא\"ל]": "דוא\"ל",
  "[מען]": "כתובת מלאה",
  "[עיר]": "עיר",
  "[מיקוד]": "מיקוד",
};

function detectPlaceholders(text: string): string[] {
  const regex = /\[([^\]]+)\]/g;
  const found = new Set<string>();
  let match;
  while ((match = regex.exec(text)) !== null) {
    found.add(match[0]);
  }
  return Array.from(found);
}

function generateDocHtml(content: string): string {
  const paragraphs = content
    .split("\n")
    .filter((line) => line.trim() !== "")
    .map((line) => {
      const trimmed = line.trim();
      return `<p style="margin:0 0 10px 0;font-size:14px;line-height:1.8;">${trimmed}</p>`;
    })
    .join("\n");

  return `<!DOCTYPE html>
<html dir="rtl" lang="he">
<head>
<meta charset="utf-8">
<style>
  @page { size: A4; margin: 2.5cm; }
  body {
    font-family: 'David', 'Rubik', 'Arial', sans-serif;
    font-size: 14px;
    line-height: 1.8;
    color: #1a1a1a;
    direction: rtl;
    max-width: 700px;
    margin: 0 auto;
    padding: 40px;
  }
</style>
</head>
<body>
${paragraphs}
</body>
</html>`;
}

export function AppealResponse({ content, isStreaming, fineData }: AppealResponseProps) {
  const [copied, setCopied] = useState(false);
  const [filledContent, setFilledContent] = useState(content);
  const [fieldValues, setFieldValues] = useState<Record<string, string>>({});
  const [detailsApplied, setDetailsApplied] = useState(false);

  // Keep filledContent in sync while streaming
  useEffect(() => {
    if (isStreaming) {
      setFilledContent(content);
    }
  }, [content, isStreaming]);

  // Detect placeholders once streaming is done
  const placeholders = useMemo(() => {
    if (isStreaming) return [];
    return detectPlaceholders(content);
  }, [content, isStreaming]);

  const hasPlaceholders = placeholders.length > 0 && !detailsApplied;

  // Pre-fill from fine data when placeholders are first detected
  useEffect(() => {
    if (placeholders.length > 0 && Object.keys(fieldValues).length === 0) {
      const prefilled: Record<string, string> = {};
      for (const p of placeholders) {
        if ((p === "[שם מלא]" || p.includes("שם")) && fineData?.ToName) {
          prefilled[p] = fineData.ToName;
        } else if ((p === "[מספר זהות]" || p.includes("זהות") || p.includes("ת.ז")) && fineData?.IdNumber) {
          prefilled[p] = fineData.IdNumber;
        } else {
          prefilled[p] = "";
        }
      }
      setFieldValues(prefilled);
    }
  }, [placeholders, fineData, fieldValues]);

  const handleApplyDetails = () => {
    let updated = content;
    for (const [placeholder, value] of Object.entries(fieldValues)) {
      if (value.trim()) {
        updated = updated.replaceAll(placeholder, value.trim());
      }
    }
    setFilledContent(updated);
    setDetailsApplied(true);
  };

  // The final content to use for copy/download
  const finalContent = detailsApplied ? filledContent : content;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(finalContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadDoc = () => {
    const html = generateDocHtml(finalContent);
    const blob = new Blob(["\ufeff", html], { type: "application/msword" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ערעור.doc";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadPdf = () => {
    const html = generateDocHtml(finalContent);
    const win = window.open("", "_blank");
    if (!win) return;
    win.document.write(html);
    win.document.close();
    setTimeout(() => win.print(), 300);
  };

  // Render content as formal document paragraphs
  const renderFormalContent = () => {
    const displayContent = detailsApplied ? filledContent : content;
    const lines = displayContent.split("\n");
    return lines.map((line, i) => {
      const trimmed = line.trim();
      if (trimmed === "") return <div key={i} className="h-3" />;

      // Highlight unfilled placeholders
      if (!detailsApplied && /\[.+\]/.test(trimmed)) {
        const parts = trimmed.split(/(\[[^\]]+\])/g);
        return (
          <p key={i} className="text-sm leading-[1.9] mb-2.5 text-foreground">
            {parts.map((part, j) =>
              part.startsWith("[") && part.endsWith("]") ? (
                <span
                  key={j}
                  className="bg-amber-100 text-amber-800 px-1 rounded text-xs font-medium"
                >
                  {part}
                </span>
              ) : (
                part
              )
            )}
          </p>
        );
      }

      return (
        <p key={i} className="text-sm leading-[1.9] mb-2.5 text-foreground">
          {trimmed}
        </p>
      );
    });
  };

  return (
    <div className="space-y-4">
      {/* Formal document container */}
      <div
        className={`bg-white border border-border/60 rounded-lg shadow-sm p-6 sm:p-8 ${
          isStreaming ? "streaming-cursor" : ""
        }`}
        dir="rtl"
      >
        {renderFormalContent()}
      </div>

      {/* Personal details form */}
      {hasPlaceholders && (
        <Card className="border-amber-200 bg-amber-50/50 shadow-sm">
          <CardContent className="pt-4 pb-4 space-y-3">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-7 h-7 rounded-lg bg-amber-100 flex items-center justify-center">
                <UserPen className="w-3.5 h-3.5 text-amber-700" />
              </div>
              <div>
                <p className="text-sm font-medium text-amber-900">
                  השלמת פרטים אישיים
                </p>
                <p className="text-xs text-amber-700">
                  מלא/י את הפרטים להשלמת המכתב
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {placeholders.map((placeholder) => (
                <div key={placeholder} className="space-y-1">
                  <Label className="text-xs text-amber-800">
                    {PLACEHOLDER_LABELS[placeholder] || placeholder.slice(1, -1)}
                  </Label>
                  <Input
                    value={fieldValues[placeholder] ?? ""}
                    onChange={(e) =>
                      setFieldValues((prev) => ({
                        ...prev,
                        [placeholder]: e.target.value,
                      }))
                    }
                    placeholder={placeholder.slice(1, -1)}
                    className="text-sm h-9 bg-white border-amber-200 focus:border-amber-400"
                    dir="auto"
                  />
                </div>
              ))}
            </div>

            <Button
              onClick={handleApplyDetails}
              size="sm"
              className="w-full gap-1.5 bg-amber-600 hover:bg-amber-700 text-white shadow-sm h-9"
            >
              <Check className="w-3.5 h-3.5" />
              החל פרטים על המכתב
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Action buttons */}
      {!isStreaming && content && (
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopy}
            className="gap-1.5 text-xs shadow-sm"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-green-600" />
                הועתק!
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                העתק טקסט
              </>
            )}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleDownloadDoc}
            className="gap-1.5 text-xs shadow-sm"
          >
            <FileDown className="w-3.5 h-3.5" />
            הורד Word
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleDownloadPdf}
            className="gap-1.5 text-xs shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            שמור PDF
          </Button>
        </div>
      )}
    </div>
  );
}
