import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { ADMIN_QUICK_ACTIONS, ADMIN_TOOLS } from "../constants";
import { tt } from "@/components/languages/hardcodedTranslate";

export function AdminDashboardSearch() {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const navigate = useNavigate();
  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  const select = (path: string) => {
    setOpen(false);
    navigate(path);
  };

  return (
    <>
      <Button ref={trigger} type="button" variant="outline" aria-label={tt("Search admin tools")} onClick={() => setOpen(true)} className="h-9 gap-2 rounded-full bg-card sm:min-w-52 sm:justify-start lg:min-w-72">
        <Search aria-hidden="true" className="h-4 w-4" />
        <span className="hidden text-muted-foreground sm:inline">{tt("Search admin tools")}</span>
        <kbd aria-hidden="true" className="ms-auto hidden rounded bg-muted px-1.5 text-[10px] font-semibold lg:inline">Ctrl / ⌘ K</kbd>
      </Button>
      <CommandDialog open={open} onOpenChange={next => {
        setOpen(next);
        if (!next) requestAnimationFrame(() => trigger.current?.focus());
      }}>
        <CommandInput placeholder={tt("Search admin tools")} aria-label={tt("Search admin tools")} />
        <CommandList>
          <CommandEmpty>{tt("No matching tools")}</CommandEmpty>
          <CommandGroup heading={tt("Management Tools")}>
            {ADMIN_TOOLS.map(tool => (
              <CommandItem key={tool.path} value={`${tt(tool.title)} ${tt(tool.description)}`} onSelect={() => select(tool.path)}>
                {tt(tool.title)}
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading={tt("Quick Actions")}>
            {ADMIN_QUICK_ACTIONS.map(action => (
              <CommandItem key={action.path} value={`${tt(action.label)} ${tt(action.description)}`} onSelect={() => select(action.path)}>
                {tt(action.label)}
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  );
}
