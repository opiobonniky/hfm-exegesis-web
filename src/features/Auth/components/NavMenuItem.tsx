import { ChevronDown } from "lucide-react";
import { tt } from "@/components/languages/hardcodedTranslate";
import type { NavMenuItemProps } from "../types";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export function NavMenuItem({ item, scrolled, onMenuClick, active }: NavMenuItemProps) {
  const sizeClass = scrolled
    ? "text-[clamp(0.625rem,0.78vw,0.75rem)]"
    : "text-[clamp(0.6875rem,0.91vw,0.875rem)]";
  const spacingClass = "px-[clamp(0.25rem,calc(1.5vw-0.65rem),0.75rem)] py-2 tracking-[clamp(0.025em,0.06vw,0.1em)]";
  const idleColor = scrolled ? "text-muted-foreground hover:text-primary" : "text-white/90 hover:text-white";
  const activeColor = scrolled ? "text-primary" : "text-white";

  if (item.subItems) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-current={active ? "true" : undefined}
          className={`${spacingClass} font-black rounded-xl transition-all whitespace-nowrap uppercase active:scale-95 nav-menu-item flex items-center gap-1 ${sizeClass} ${
            active ? `${activeColor} bg-brand-primary/10` : `${idleColor} hover:bg-brand-bg`
          }`}
        >
          {item.label}
          <ChevronDown className="w-2.5 h-2.5" />
        </button>
        </DropdownMenuTrigger>
          <DropdownMenuContent align="center" sideOffset={8} className="min-w-[180px] rounded-2xl py-2">
            {item.subItems.map((sub) => (
              <DropdownMenuItem
                key={sub.href}
                onSelect={() => onMenuClick(sub.href)}
                className="cursor-pointer px-5 py-2.5 font-bold uppercase tracking-wider text-[11px] text-muted-foreground focus:text-primary"
              >
                {sub.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onMenuClick(item.href)}
      aria-current={active ? "true" : undefined}
      className={`relative ${spacingClass} font-black rounded-xl transition-all whitespace-nowrap uppercase active:scale-95 nav-menu-item after:absolute after:left-3 after:right-3 after:-bottom-0.5 after:h-0.5 after:rounded-full after:transition-colors ${sizeClass} ${
        active ? `${activeColor} after:bg-brand-accent` : `${idleColor} after:bg-transparent`
      }`}
    >
      {item.label || tt("Home")}
    </button>
  );
}
