"use client";
import * as React from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "../../ui/button";
import { useLabels } from "../../../lib/labels";

export type StepButtonsProps = {
  /** Absent = the button is disabled (the first / last row). */
  onPrev?: () => void;
  onNext?: () => void;
  labels?: { previous?: string; next?: string };
};

/** The previous / next pair of a detail overlay's header; the caller owns the row around it. */
export function StepButtons({ onPrev, onNext, labels }: StepButtonsProps): React.ReactElement {
  const L = useLabels();
  return (
    <>
      <Button variant="outline" size="icon" aria-label={labels?.previous ?? L.previous} disabled={!onPrev} onClick={onPrev}>
        <ChevronUp className="h-4 w-4" />
      </Button>
      <Button variant="outline" size="icon" aria-label={labels?.next ?? L.next} disabled={!onNext} onClick={onNext}>
        <ChevronDown className="h-4 w-4" />
      </Button>
    </>
  );
}
