"use client";

import { useEffect, useRef, useState } from "react";
import { format, isValid, parse } from "date-fns";
import { pl } from "date-fns/locale";
import { CalendarDays, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

// Same value shape as <input type="datetime-local">, so the forms keep using
// toDatetimeLocalValue / fromDatetimeLocalValue from @pkka/domain.
const VALUE_FORMAT = "yyyy-MM-dd'T'HH:mm";
const SLOT_MINUTES = 15;
const DEFAULT_TIME = "18:00";

const SLOTS = Array.from({ length: (24 * 60) / SLOT_MINUTES }, (_, index) => {
  const minutes = index * SLOT_MINUTES;
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
});

function parseValue(value: string) {
  if (!value) return undefined;
  const date = parse(value, VALUE_FORMAT, new Date());
  return isValid(date) ? date : undefined;
}

function withTime(day: Date, time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  const next = new Date(day);
  next.setHours(hours, minutes, 0, 0);
  return format(next, VALUE_FORMAT);
}

type DateTimePickerProps = {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  /** Shows "Wyczyść" for fields that may stay empty. */
  clearable?: boolean;
  className?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
};

export function DateTimePicker({
  id,
  value,
  onChange,
  placeholder = "Wybierz datę i godzinę",
  clearable = false,
  className,
  ...aria
}: DateTimePickerProps) {
  const [open, setOpen] = useState(false);
  const selected = parseValue(value);
  const time = selected ? format(selected, "HH:mm") : undefined;
  // A time saved before the picker existed may sit between slots: keep it choosable.
  const slots =
    time && !SLOTS.includes(time) ? [...SLOTS, time].sort((a, b) => a.localeCompare(b)) : SLOTS;
  const selectedSlot = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    // Wait for the popover to mount, then scroll the chosen hour (or the usual
    // evening start for an empty field) into view instead of midnight.
    const frame = requestAnimationFrame(() =>
      selectedSlot.current?.scrollIntoView({ block: "center" }),
    );
    return () => cancelAnimationFrame(frame);
  }, [open]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          id={id}
          type="button"
          // aria-invalid is not allowed on a button; the error text still reaches screen
          // readers through aria-describedby.
          data-invalid={aria["aria-invalid"] || undefined}
          aria-describedby={aria["aria-describedby"]}
          className={cn(
            "border-field-border bg-background text-foreground flex h-11 w-full min-w-0 cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm transition-all outline-none",
            "focus-visible:border-primary data-[state=open]:border-primary",
            "disabled:pointer-events-none disabled:opacity-50",
            "data-invalid:border-destructive data-invalid:ring-destructive/20 data-invalid:ring-3",
            className,
          )}
        >
          <CalendarDays className="text-muted-foreground size-4 shrink-0" aria-hidden="true" />
          <span className={cn("flex-1 truncate", !selected && "text-muted-foreground")}>
            {selected ? format(selected, "EEE, d MMMM yyyy, HH:mm", { locale: pl }) : placeholder}
          </span>
          <ChevronDown className="text-muted-foreground size-4 shrink-0" aria-hidden="true" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto gap-0 overflow-hidden p-0">
        <div className="flex flex-col sm:flex-row">
          <Calendar
            className="p-2.5"
            mode="single"
            locale={pl}
            selected={selected}
            defaultMonth={selected}
            onSelect={(day) => day && onChange(withTime(day, time ?? DEFAULT_TIME))}
          />
          <div className="border-border relative border-t sm:w-32 sm:border-t-0 sm:border-l">
            {/* Absolute on wider screens so the list is exactly as tall as the calendar. */}
            <div className="flex flex-col sm:absolute sm:inset-0">
              <p className="font-heading text-foreground px-3 pt-3 pb-2 text-sm font-medium">
                {selected ? format(selected, "EEE, d MMMM", { locale: pl }) : "Godzina"}
              </p>
              <div
                role="group"
                aria-label="Godzina"
                className="grid max-h-40 grid-cols-4 gap-1 overflow-y-auto px-2 pb-2 sm:max-h-none sm:min-h-0 sm:flex-1 sm:grid-cols-1"
              >
                {slots.map((slot) => {
                  const active = slot === time;
                  return (
                    <button
                      key={slot}
                      ref={slot === (time ?? DEFAULT_TIME) ? selectedSlot : undefined}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        onChange(withTime(selected ?? new Date(), slot));
                        setOpen(false);
                      }}
                      className={cn(
                        "focus-visible:border-ring focus-visible:ring-ring/50 rounded-lg border px-2 py-1.5 text-sm tabular-nums outline-none focus-visible:ring-3",
                        active
                          ? "bg-primary text-primary-foreground border-primary font-medium"
                          : "border-field-border hover:bg-muted",
                      )}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
        {clearable && selected ? (
          <div className="border-border flex justify-end border-t p-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                onChange("");
                setOpen(false);
              }}
            >
              Wyczyść
            </Button>
          </div>
        ) : null}
      </PopoverContent>
    </Popover>
  );
}
