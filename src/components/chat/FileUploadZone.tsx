"use client";

import { useState, useRef, useCallback } from "react";
import { ACCEPTED_FILE_TYPES } from "@/lib/constants";

interface FileUploadZoneProps {
  onFileSelect: (file: File) => void;
  disabled: boolean;
}

export function FileUploadZone({ onFileSelect, disabled }: FileUploadZoneProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    (file: File) => {
      if (!ACCEPTED_FILE_TYPES.includes(file.type)) {
        alert("סוג קובץ לא נתמך. אנא העלה PDF, JPEG, PNG או WebP.");
        return;
      }
      onFileSelect(file);
    },
    [onFileSelect]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  return (
    <div
      className={`upload-zone text-center ${isDragOver ? "drag-over" : ""} ${disabled ? "opacity-50 pointer-events-none" : ""}`}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragOver(true);
      }}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
    >
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        accept=".pdf,.jpg,.jpeg,.png,.webp"
        onChange={handleChange}
        disabled={disabled}
      />
      <div className="flex flex-col items-center gap-3">
        <div className="text-4xl">📄</div>
        <p className="text-sm font-medium">
          גרור/י קובץ לכאן או לחץ/י לבחירה
        </p>
        <p className="text-xs text-muted-foreground">
          PDF, JPEG, PNG, WebP
        </p>
      </div>
    </div>
  );
}
