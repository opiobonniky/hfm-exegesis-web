import { Loader2 } from 'lucide-react';
import { tt } from '@/components/languages/hardcodedTranslate';
import { Switch } from '@/components/ui/switch';
import type { BibleDownloadListProps } from '../types';

export function BibleDownloadList({ editions, savingId, onToggle }: BibleDownloadListProps) {
  if (!editions.length) {
    return <p className="rounded-xl border border-dashed p-8 text-center text-muted-foreground">{tt('No Bible editions found.')}</p>;
  }

  return (
    <ul className="divide-y divide-border rounded-xl border bg-card">
      {editions.map(edition => (
        <li key={edition.id} className="flex items-center justify-between gap-4 px-4 py-3">
          <div className="min-w-0">
            <h2 className="text-sm font-medium">{edition.name}</h2>
            <p className="text-xs text-muted-foreground">{edition.languageName}</p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span className="text-xs text-muted-foreground">
              {!edition.available ? tt('Scripture file unavailable')
                : edition.downloadEnabled ? tt('Download enabled') : tt('Online only')}
            </span>
            {savingId === edition.id && <Loader2 className="h-4 w-4 animate-spin" aria-label={tt('Saving…')} />}
            <Switch
              checked={edition.downloadEnabled}
              onCheckedChange={enabled => onToggle(edition, enabled)}
              disabled={!edition.available || savingId !== null}
              aria-label={`${tt('Enable download')}: ${edition.name}`}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
