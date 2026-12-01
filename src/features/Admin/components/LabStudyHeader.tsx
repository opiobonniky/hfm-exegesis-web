import { ArrowLeft, BookOpenCheck } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { tt } from "@/components/languages/hardcodedTranslate";

export function LabStudyHeader({ title, description, back, children }: {
  title: string;
  description: string;
  back?: () => void;
  children?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div>
        {back && (
          <Button type="button" variant="ghost" className="mb-2 gap-2" onClick={back}>
            <ArrowLeft className="size-4 rtl:rotate-180" />{tt("Back")}
          </Button>
        )}
        <h2 className="flex items-center gap-2 font-serif text-2xl font-bold sm:text-3xl">
          <BookOpenCheck className="size-6 text-primary" />{tt(title)}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">{tt(description)}</p>
      </div>
      {children}
    </header>
  );
}
