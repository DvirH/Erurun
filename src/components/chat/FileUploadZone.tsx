"use client";

import { useState, useRef, useCallback } from "react";
import { ACCEPTED_FILE_TYPES } from "@/lib/constants";
import { Upload, FileImage, AlertCircle } from "lucide-react";

interface FileUploadZoneProps {
  onFileSelect: (file: File) => void;
  disabled: boolean;
}

export function FileUploadZone({ onFileSelect, disabled }: FileUploadZoneProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    (files: FileList | null) => {
      if (!files || files.length === 0) return;

      if (files.length > 1) {
        setError("ניתן להעלות קובץ אחד בלבד. אנא בחר/י קובץ יחיד.");
        return;
      }

      const file = files[0];
      if (!ACCEPTED_FILE_TYPES.includes(file.type)) {
        setError("סוג קובץ לא נתמך. אנא העלה PDF, JPEG, PNG או WebP.");
        return;
      }

      setError("");
      onFileSelect(file);
    },
    [onFileSelect]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      handleFile(e.dataTransfer.files);
    },
    [handleFile]
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      handleFile(e.target.files);
      e.target.value = "";
    },
    [handleFile]
  );

  return (
    <div className="space-y-2">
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
          <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
            {isDragOver ? (
              <FileImage className="w-7 h-7 text-primary" />
            ) : (
              <Upload className="w-7 h-7 text-primary/70" />
            )}
          </div>
          <div>
            <p className="text-sm font-medium text-foreground">
              גרור/י קובץ לכאן או לחץ/י לבחירה
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              קובץ אחד בלבד — PDF, JPEG, PNG, WebP
            </p>
          </div>
        </div>
      </div>
      {error && (
        <div className="flex items-center gap-1.5 text-xs text-destructive px-1">
          <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
          {error}
        </div>
      )}
    </div>
  );
}
