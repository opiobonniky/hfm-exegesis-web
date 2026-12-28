import { BookOpen } from "lucide-react";

export interface JournalDetailTitleBlockProps {
  title: string | null;
  reference: string;
}

export default function JournalDetailTitleBlock({ title, reference }: JournalDetailTitleBlockProps) {
  return (
    <>
      {title && <h2 className="text-[clamp(26px,4vw,36px)] font-bold text-foreground leading-tight mb-2 tracking-tight font-serif">{title}</h2>}
      {reference && (
        <div className="flex items-center gap-1.5 mt-1 text-[14px] text-muted-foreground">
          <BookOpen size={16} />
          <div className="font-medium">{reference}</div>
        </div>
      )}
    </>
  );
}
