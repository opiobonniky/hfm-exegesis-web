"use client";

import * as React from "react";
import { Check, ChevronsUpDown } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { tt } from '@/components/languages/hardcodedTranslate';

export interface ComboboxOption {
  icon?: React.ReactNode;
  value: string;
  label: string;
  description?: string;
  group?: string;
  keywords?: string[];
}

interface ComboboxProps {
  options: ComboboxOption[];
  value?: string;
  onChange: (value: string) => void;
  placeholder: string;
  searchPlaceholder?: string;
  disabled?: boolean;
  clearable?: boolean;
  width?: string;
  className?: string;
  id?: string;
  translate?: "yes" | "no";
  triggerContent?: React.ReactNode;
  selectedLabel?: string;
  emptyMessage?: string;
  popoverWidth?: string;
  side?: "top" | "bottom";
  align?: "start" | "center" | "end";
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  ariaLabel?: string;
  busy?: boolean;
  invalid?: boolean;
}

export function Combobox({
  options,
  value,
  onChange,
  placeholder,
  searchPlaceholder = tt("Search..."),
  disabled = false,
  clearable = true,
  width = "w-[180px]",
  className,
  id,
  translate,
  triggerContent,
  selectedLabel,
  emptyMessage = tt("No results found."),
  popoverWidth = "w-[var(--radix-popover-trigger-width)]",
  side,
  align = "start",
  open: controlledOpen,
  onOpenChange,
  ariaLabel,
  busy,
  invalid = false,
}: ComboboxProps) {
  const [internalOpen, setInternalOpen] = React.useState(false);
  const open = controlledOpen ?? internalOpen;
  const setOpen = (next: boolean) => {
    setInternalOpen(next);
    onOpenChange?.(next);
  };

  const label = selectedLabel ?? options.find(opt => opt.value === value)?.label ?? placeholder;

  const groupedOptions = React.useMemo(() => {
    const groups = new Map<string, ComboboxOption[]>();
    options.forEach((opt) => {
      const key = opt.group || "General";
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key)?.push(opt);
    });
    return Array.from(groups.entries());
  }, [options]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          id={id}
          translate={translate}
          variant="outline"
          role="combobox"
          aria-label={ariaLabel}
          aria-expanded={open}
          aria-invalid={invalid || undefined}
          aria-busy={busy || undefined}
          className={cn(
            "min-w-0 justify-between text-start",
            translate === "no" && "notranslate",
            invalid && "border-destructive focus-visible:ring-destructive",
            width,
            className,
          )}
          disabled={disabled}
        >
          {triggerContent ?? <>
            <span className="truncate">{label}</span>
            <ChevronsUpDown aria-hidden="true" className="ms-2 h-4 w-4 shrink-0 opacity-50" />
          </>}
        </Button>
      </PopoverTrigger>
      <PopoverContent side={side} align={align} translate={translate} aria-label={ariaLabel || placeholder}
        className={cn("min-w-32 max-w-[calc(100vw-1rem)] p-0", translate === "no" && "notranslate", popoverWidth)}>
        <Command>
          <CommandInput placeholder={searchPlaceholder} aria-label={searchPlaceholder} />
          <CommandList>
            <CommandEmpty>{emptyMessage}</CommandEmpty>
            {groupedOptions.map(([groupName, groupItems]) => (
              <CommandGroup key={groupName} heading={groupName === "General" ? undefined : groupName}>
                {groupItems.map((opt) => (
                  <CommandItem
                    key={opt.value}
                    value={`${groupName} ${opt.label} ${opt.value}`}
                    keywords={opt.description ? [opt.description, ...(opt.keywords ?? [])] : opt.keywords}
                    onSelect={() => {
                      if (opt.value !== value) onChange(opt.value);
                      else if (clearable) onChange("");
                      setOpen(false);
                    }}
                  >
                    {opt.icon ?? <Check
                      className={cn(
                        "me-2 h-4 w-4",
                        value === opt.value ? "opacity-100" : "opacity-0",
                      )}
                    />}
                    <span className="min-w-0">
                      <span className="block">{opt.label}</span>
                      {opt.description && <span className="block text-xs text-muted-foreground">{opt.description}</span>}
                    </span>
                  </CommandItem>
                ))}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
