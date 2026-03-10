"use client";

import { useState, useRef, useCallback } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, X, ArrowLeft, Paperclip, FileText, ImageIcon } from "lucide-react";

interface EvidenceUploadProps {
  onSubmit: (files: File[]) => void;
  disabled: boolean;
}

const ACCEPTED_EVIDENCE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

const ACCEPTED_EXTENSIONS = ".jpg,.jpeg,.png,.webp,.pdf,.doc,.docx";
const MAX_EVIDENCE_FILES = 10;

function getFileIcon(type: string) {
  if (type.startsWith("image/")) return <ImageIcon className="w-4 h-4 text-primary/70" />;
  return <FileText className="w-4 h-4 text-primary/70" />;
}

export function EvidenceUpload({ onSubmit, disabled }: EvidenceUploadProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<(string | null)[]>([]);
  const [error, setError] = useState("");
  const [isDragOver, setIsDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback(
    (newFiles: FileList | File[]) => {
      const incoming = Array.from(newFiles);
      const invalid = incoming.filter(
        (f) => !ACCEPTED_EVIDENCE_TYPES.includes(f.type)
      );
      if (invalid.length > 0) {
        setError("סוג קובץ לא נתמך. ניתן להעלות תמונות, PDF או מסמכי Word.");
        return;
      }

      const total = files.length + incoming.length;
      if (total > MAX_EVIDENCE_FILES) {
        setError(`ניתן להעלות עד ${MAX_EVIDENCE_FILES} קבצים`);
        return;
      }

      setError("");
      const updated = [...files, ...incoming];
      setFiles(updated);

      // Generate previews for images, null for docs
      incoming.forEach((file) => {
        if (file.type.startsWith("image/")) {
          const reader = new FileReader();
          reader.onload = (e) => {
            setPreviews((prev) => [...prev, e.target?.result as string]);
          };
          reader.readAsDataURL(file);
        } else {
          setPreviews((prev) => [...prev, null]);
        }
      });
    },
    [files]
  );

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      addFiles(e.target.files);
      e.target.value = "";
    }
  };

  return (
    <Card className="w-full shadow-md border-border/50 overflow-hidden">
      <CardContent className="pt-5 pb-5 space-y-4">
        <div className="flex items-center gap-2.5 mb-1">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <Paperclip className="w-4 h-4 text-primary" />
          </div>
          <div>
            <p className="text-sm font-medium">קבצים וראיות נוספות</p>
            <p className="text-xs text-muted-foreground">
              ניתן להוסיף תמונות מהמקום, צילומי מסך, מסמכים או כל ראיה רלוונטית
              (אופציונלי, עד {MAX_EVIDENCE_FILES} קבצים)
            </p>
          </div>
        </div>

        {/* File list */}
        {files.length > 0 && (
          <div className="grid grid-cols-2 gap-2">
            {files.map((file, i) => (
              <div
                key={i}
                className="relative group rounded-lg overflow-hidden border border-border/50 bg-muted/30"
              >
                {previews[i] ? (
                  <img
                    src={previews[i]!}
                    alt={`ראיה ${i + 1}`}
                    className="w-full h-24 object-cover"
                  />
                ) : (
                  <div className="w-full h-24 flex items-center justify-center">
                    {getFileIcon(file.type)}
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => removeFile(i)}
                  className="absolute top-1 left-1 w-5 h-5 bg-destructive text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X className="w-3 h-3" />
                </button>
                <p className="text-[10px] text-muted-foreground truncate px-2 py-1 border-t border-border/30">
                  {file.name}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Drop zone / Add button */}
        {files.length < MAX_EVIDENCE_FILES && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragOver(true);
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragOver(false);
              if (e.dataTransfer.files.length > 0) {
                addFiles(e.dataTransfer.files);
              }
            }}
            disabled={disabled}
            className={`w-full border-2 border-dashed rounded-xl p-4 flex items-center justify-center gap-2 text-sm text-muted-foreground transition-all cursor-pointer disabled:opacity-50 disabled:pointer-events-none ${
              isDragOver
                ? "border-primary bg-primary/10 scale-[1.01] shadow-md"
                : "border-primary/20 hover:border-primary/40 hover:bg-primary/5"
            }`}
          >
            <Plus className="w-4 h-4" />
            {isDragOver ? "שחרר/י כאן" : "גרור/י קבצים לכאן או לחץ/י להוספה"}
          </button>
        )}

        <input
          ref={inputRef}
          type="file"
          className="hidden"
          accept={ACCEPTED_EXTENSIONS}
          multiple
          onChange={handleChange}
          disabled={disabled}
        />

        {error && <p className="text-xs text-destructive">{error}</p>}

        <Button
          onClick={() => onSubmit(files)}
          disabled={disabled}
          className="w-full gap-2 shadow-md shadow-primary/20 h-10 text-sm font-medium"
        >
          {files.length > 0
            ? `המשך עם ${files.length} ${files.length === 1 ? "קובץ" : "קבצים"}`
            : "המשך ללא קבצים נוספים"}
          <ArrowLeft className="w-4 h-4" />
        </Button>
      </CardContent>
    </Card>
  );
}
