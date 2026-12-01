// AdminListToolbar — sticky search + result count shared by admin list pages.
import type { ReactNode } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { tt } from "@/components/languages/hardcodedTranslate";
import { AdminSearchBar } from "./AdminStates";

interface Props {
  value: string;
  onChange: (value: string) => void;
  onSearch?: () => void;
  placeholder?: string;
  count?: ReactNode;
  children?: ReactNode;
  /** Renders a Clear filters button in the count slot. */
  onClear?: () => void;
  clearDisabled?: boolean;
  /** Set false when a parent already provides the sticky container. */
  sticky?: boolean;
}

export function AdminListToolbar({
  value, onChange, onSearch, placeholder, count, children, onClear, clearDisabled = false, sticky = true,
}: Props) {
  return (
    <div className={`${sticky ? "sticky top-0 z-30 mb-4" : "mb-3"} rounded-xl border border-border/70 bg-background/95 px-3 py-2.5 shadow-sm backdrop-blur supports-[backdrop-filter]:bg-background/85`}>
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <AdminSearchBar
            value={value}
            onChange={onChange}
            onSearch={onSearch}
            placeholder={placeholder}
          />
        </div>
        {children}
        {onClear ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClear}
            disabled={clearDisabled}
            className="shrink-0 gap-1.5"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            {tt("Clear filters")}
          </Button>
        ) : count != null ? (
          <span className="hidden shrink-0 text-xs text-muted-foreground sm:block">{count}</span>
        ) : null}
      </div>
    </div>
  );
}
