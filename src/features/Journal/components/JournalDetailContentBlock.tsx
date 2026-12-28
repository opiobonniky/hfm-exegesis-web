export interface JournalDetailContentBlockProps {
  content: string | null;
}

export default function JournalDetailContentBlock({ content }: JournalDetailContentBlockProps) {
  if (!content) return null;
  return <div className="mb-6 text-[17px] leading-[1.8] text-foreground/90 whitespace-pre-line font-serif">{content}</div>;
}
