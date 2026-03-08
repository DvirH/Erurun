"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { FINE_DATA_LABELS } from "@/lib/constants";
import type { FineData } from "@/lib/types";

interface FineDataCardProps {
  fineData: FineData;
  onConfirm: (data: FineData, evidence: string) => void;
  disabled: boolean;
}

export function FineDataCard({ fineData, onConfirm, disabled }: FineDataCardProps) {
  const [editedData, setEditedData] = useState<FineData>({ ...fineData });
  const [evidence, setEvidence] = useState("");

  const handleFieldChange = (key: keyof FineData, value: string) => {
    setEditedData((prev) => ({ ...prev, [key]: value || null }));
  };

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <CardTitle className="text-base">פרטי הדו&quot;ח שחולצו</CardTitle>
        <p className="text-xs text-muted-foreground">
          ניתן לערוך את הפרטים לפני שליחת הערעור
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {(Object.keys(FINE_DATA_LABELS) as (keyof FineData)[]).map((key) => (
            <div key={key} className="space-y-1">
              <Label htmlFor={key} className="text-xs">
                {FINE_DATA_LABELS[key]}
              </Label>
              <Input
                id={key}
                value={editedData[key] ?? ""}
                onChange={(e) => handleFieldChange(key, e.target.value)}
                disabled={disabled}
                className="text-sm h-8"
                dir="auto"
              />
            </div>
          ))}
        </div>

        <div className="space-y-1 pt-2">
          <Label htmlFor="evidence" className="text-xs">
            טענות או ראיות נוספות (אופציונלי)
          </Label>
          <Textarea
            id="evidence"
            value={evidence}
            onChange={(e) => setEvidence(e.target.value)}
            placeholder="למשל: לא הייתי במקום, שילמתי כבר, יש לי ראיות..."
            disabled={disabled}
            className="text-sm min-h-[80px]"
            dir="auto"
          />
        </div>

        <Button
          onClick={() => onConfirm(editedData, evidence)}
          disabled={disabled}
          className="w-full"
        >
          אשר/י ונסח ערעור
        </Button>
      </CardContent>
    </Card>
  );
}
