"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { FINE_DATA_LABELS, REQUIRED_FINE_FIELDS } from "@/lib/constants";
import { ClipboardCheck, Send, FileSearch } from "lucide-react";
import type { FineData } from "@/lib/types";

interface FineDataCardProps {
  fineData: FineData;
  onConfirm: (data: FineData, evidence: string) => void;
  disabled: boolean;
}

export function FineDataCard({ fineData, onConfirm, disabled }: FineDataCardProps) {
  const [editedData, setEditedData] = useState<FineData>({ ...fineData });
  const [evidence, setEvidence] = useState("");
  const [showErrors, setShowErrors] = useState(false);

  const handleFieldChange = (key: keyof FineData, value: string) => {
    setEditedData((prev) => ({ ...prev, [key]: value || null }));
  };

  const isRequired = (key: keyof FineData) =>
    REQUIRED_FINE_FIELDS.includes(key);

  const getMissingRequired = () =>
    REQUIRED_FINE_FIELDS.filter(
      (key) => !editedData[key as keyof FineData]?.trim()
    );

  const handleSubmit = () => {
    const missing = getMissingRequired();
    if (missing.length > 0) {
      setShowErrors(true);
      return;
    }
    onConfirm(editedData, evidence);
  };

  const missingFields = showErrors ? getMissingRequired() : [];

  return (
    <Card className="w-full shadow-md border-border/50 overflow-hidden">
      <CardHeader className="pb-3 bg-gradient-to-l from-primary/5 to-transparent">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <FileSearch className="w-4 h-4 text-primary" />
          </div>
          <div>
            <CardTitle className="text-base">פרטי הדו&quot;ח שחולצו</CardTitle>
            <p className="text-xs text-muted-foreground mt-0.5">
              ניתן לערוך את הפרטים לפני שליחת הערעור
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 pt-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {(Object.keys(FINE_DATA_LABELS) as (keyof FineData)[]).map((key) => {
            const required = isRequired(key);
            const hasError = missingFields.includes(key);
            return (
              <div key={key} className="space-y-1.5">
                <Label htmlFor={key} className="text-xs font-medium text-muted-foreground">
                  {FINE_DATA_LABELS[key]}
                  {required && <span className="text-destructive mr-0.5">*</span>}
                </Label>
                <Input
                  id={key}
                  value={editedData[key] ?? ""}
                  onChange={(e) => handleFieldChange(key, e.target.value)}
                  disabled={disabled}
                  className={`text-sm h-9 bg-muted/30 border-border/50 focus:bg-card transition-colors ${
                    hasError ? "border-destructive ring-1 ring-destructive/30" : ""
                  }`}
                  dir="auto"
                />
              </div>
            );
          })}
        </div>

        {showErrors && missingFields.length > 0 && (
          <p className="text-xs text-destructive">
            אנא מלא/י את השדות המסומנים בכוכבית כדי להמשיך
          </p>
        )}

        <div className="space-y-1.5 pt-1">
          <Label htmlFor="evidence" className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
            <ClipboardCheck className="w-3.5 h-3.5" />
            טענות או ראיות נוספות (אופציונלי)
          </Label>
          <Textarea
            id="evidence"
            value={evidence}
            onChange={(e) => setEvidence(e.target.value)}
            placeholder="למשל: לא הייתי במקום, שילמתי כבר, יש לי ראיות..."
            disabled={disabled}
            className="text-sm min-h-[80px] bg-muted/30 border-border/50 focus:bg-card transition-colors"
            dir="auto"
          />
        </div>

        <Button
          onClick={handleSubmit}
          disabled={disabled}
          className="w-full gap-2 shadow-md shadow-primary/20 h-11 text-sm font-medium"
        >
          <Send className="w-4 h-4" />
          אשר/י ונסח ערעור
        </Button>
      </CardContent>
    </Card>
  );
}
