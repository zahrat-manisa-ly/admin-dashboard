"use client";

import { XIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SheetClose } from "@/components/ui/sheet";

//--------sheet-close-button----//
/**
 * The built-in sheet close button is pinned to the right and covers Arabic titles. Use this one with
 * `showCloseButton={false}` on `SheetContent` and `className="pe-12"` on `SheetHeader`.
 */
export function SheetCloseButton({ label }: { label: string }) {
  return (
    <SheetClose asChild>
      <Button variant="ghost" size="icon-sm" className="absolute end-3 top-3" aria-label={label}>
        <XIcon />
      </Button>
    </SheetClose>
  );
}
//-------end-sheet-close-button----//
