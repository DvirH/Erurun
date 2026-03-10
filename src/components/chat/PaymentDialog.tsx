"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CreditCard, Shield, Check } from "lucide-react";

interface PaymentDialogProps {
  onPay: () => void;
  disabled: boolean;
}

export function PaymentDialog({ onPay, disabled }: PaymentDialogProps) {
  const [processing, setProcessing] = useState(false);

  const handlePay = async () => {
    setProcessing(true);
    // Simulate payment processing
    await new Promise((resolve) => setTimeout(resolve, 1200));
    setProcessing(false);
    onPay();
  };

  return (
    <Card className="w-full shadow-md border-border/50 overflow-hidden">
      <div className="bg-gradient-to-l from-primary/10 via-primary/5 to-transparent px-5 py-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <CreditCard className="w-4 h-4 text-primary" />
          </div>
          <div>
            <p className="text-sm font-semibold">תשלום עבור ניסוח ערעור</p>
            <p className="text-xs text-muted-foreground">
              תשלום חד פעמי עבור ניסוח הערעור
            </p>
          </div>
        </div>
      </div>
      <CardContent className="pt-5 pb-5 space-y-4">
        <div className="bg-muted/40 rounded-xl p-4 text-center">
          <p className="text-3xl font-bold text-foreground">
            25 <span className="text-lg font-medium text-muted-foreground">&#8362;</span>
          </p>
          <p className="text-xs text-muted-foreground mt-1">ערעור מקצועי מותאם אישית</p>
        </div>

        <ul className="space-y-2 text-sm text-muted-foreground">
          <li className="flex items-center gap-2">
            <Check className="w-4 h-4 text-primary flex-shrink-0" />
            <span>ערעור מנוסח על ידי AI מומחה בדיני תעבורה</span>
          </li>
          <li className="flex items-center gap-2">
            <Check className="w-4 h-4 text-primary flex-shrink-0" />
            <span>מותאם לפרטי הדו&quot;ח שלך</span>
          </li>
          <li className="flex items-center gap-2">
            <Check className="w-4 h-4 text-primary flex-shrink-0" />
            <span>מוכן לשליחה מיידית</span>
          </li>
        </ul>

        <Button
          onClick={handlePay}
          disabled={disabled || processing}
          className="w-full gap-2 shadow-md shadow-primary/20 h-11 text-sm font-medium"
        >
          {processing ? (
            <>
              <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
              מעבד תשלום...
            </>
          ) : (
            <>
              <Shield className="w-4 h-4" />
              שלם/י 25 &#8362; והמשך/י
            </>
          )}
        </Button>

        <p className="text-[10px] text-muted-foreground text-center flex items-center justify-center gap-1">
          <Shield className="w-3 h-3" />
          תשלום מאובטח
        </p>
      </CardContent>
    </Card>
  );
}
