import ContentCard from "./ContentCard";
import type { UserDashboardPageModel } from "../hooks/useUserDashboard";
import { tt } from '@/components/languages/hardcodedTranslate';

interface Props {
  model: UserDashboardPageModel;
}

export function LatestJournalCard({ model }: Props) {
  if (!model.latestEntry) return null;
  const entryId = model.latestEntry.id;
  const open = () => model.navigate("/journal/view", { state: { entryId } });
  return (
    <ContentCard title={tt("Latest Journal")} cta="Open" onClick={open} onCta={open}>
      <div className="font-semibold text-sm text-foreground line-clamp-1">
        {model.latestEntry.title || tt("Untitled Journal Reflection")}
      </div>
      {(model.latestEntry.bookName || model.latestEntry.content) && (
        <div className="text-xs text-muted-foreground/60 mt-1 line-clamp-1">
          {model.latestEntry.bookName
            ? `${model.latestEntry.bookName}${model.latestEntry.chapter ? ` ${model.latestEntry.chapter}` : ""}`
            : model.latestEntry.content}
        </div>
      )}
    </ContentCard>
  );
}
