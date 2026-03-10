"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Mail, ArrowLeft } from "lucide-react";

interface ContactFormProps {
  onSubmit: (email: string) => void;
  disabled: boolean;
}

export function ContactForm({ onSubmit, disabled }: ContactFormProps) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  const validate = (value: string): boolean => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  };

  const handleSubmit = () => {
    const trimmed = email.trim();
    if (!trimmed) {
      setError("אנא הזן/י כתובת אימייל");
      return;
    }
    if (!validate(trimmed)) {
      setError("אנא הזן/י כתובת אימייל תקינה");
      return;
    }
    setError("");
    onSubmit(trimmed);
  };

  return (
    <Card className="w-full shadow-md border-border/50">
      <CardContent className="pt-5 pb-5 space-y-4">
        <div className="flex items-center gap-2.5 mb-1">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <Mail className="w-4 h-4 text-primary" />
          </div>
          <div>
            <p className="text-sm font-medium">כתובת אימייל</p>
            <p className="text-xs text-muted-foreground">
              כדי להמשיך, אנא הזן/י את כתובת האימייל שלך
            </p>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="email" className="text-xs font-medium text-muted-foreground">
            אימייל
          </Label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (error) setError("");
            }}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            placeholder="example@email.com"
            disabled={disabled}
            className="text-sm h-10 bg-muted/30 border-border/50 focus:bg-card transition-colors"
            dir="ltr"
          />
          {error && (
            <p className="text-xs text-destructive">{error}</p>
          )}
        </div>

        <Button
          onClick={handleSubmit}
          disabled={disabled || !email.trim()}
          className="w-full gap-2 shadow-md shadow-primary/20 h-10 text-sm font-medium"
        >
          המשך
          <ArrowLeft className="w-4 h-4" />
        </Button>
      </CardContent>
    </Card>
  );
}
