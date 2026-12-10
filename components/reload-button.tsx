"use client";

import { RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ReloadButton() {
  return (
    <Button className="h-12 w-full" onClick={() => location.reload()}>
      <RotateCw aria-hidden />
      Reintentar
    </Button>
  );
}
