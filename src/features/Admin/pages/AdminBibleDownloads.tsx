import { Download } from 'lucide-react';
import { tt } from '@/components/languages/hardcodedTranslate';
import { Button } from '@/components/ui/button';
import { AdminCardGridSkeleton } from '../components/AdminCardGridSkeleton';
import { AdminListToolbar } from '../components/AdminListToolbar';
import { BibleDownloadLanguageFilter } from '../components/BibleDownloadLanguageFilter';
import { BibleDownloadList } from '../components/BibleDownloadList';
import { BibleDownloadPermissionDialog } from '../components/BibleDownloadPermissionDialog';
import { BIBLE_DOWNLOADS_DESCRIPTION, BIBLE_DOWNLOADS_TITLE } from '../constants/bibleDownloads';
import { useAdminBibleDownloads } from '../hooks/useAdminBibleDownloads';

export default function AdminBibleDownloads() {
  const data = useAdminBibleDownloads();

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <header className="flex items-center gap-3">
        <Download className="h-6 w-6 text-primary" aria-hidden="true" />
        <div>
          <h1 className="text-2xl font-bold">{tt(BIBLE_DOWNLOADS_TITLE)}</h1>
          <p className="text-sm text-muted-foreground">{tt(BIBLE_DOWNLOADS_DESCRIPTION)}</p>
        </div>
      </header>
      <AdminListToolbar
        value={data.search}
        onChange={data.setSearch}
        placeholder={tt('Search by Bible edition or language…')}
        count={data.loading || data.loadError ? undefined : `${data.editions.length} ${tt('results')}`}
      >
        <BibleDownloadLanguageFilter value={data.language} options={data.languages} onChange={data.setLanguage} />
      </AdminListToolbar>
      {data.loading ? (
        <AdminCardGridSkeleton count={4} label={tt('Loading Bible editions…')} />
      ) : data.loadError ? (
        <div role="alert" className="flex flex-wrap items-center gap-3 rounded-xl border bg-card p-4 text-sm">
          <p>{tt('Could not load Bible downloads')}</p>
          <Button variant="outline" size="sm" onClick={data.retry}>{tt('Retry')}</Button>
        </div>
      ) : (
        <BibleDownloadList editions={data.editions} savingId={data.savingId} onToggle={data.toggle} />
      )}
      <BibleDownloadPermissionDialog
        edition={data.permissionEdition}
        onCancel={data.cancelPermission}
        onConfirm={data.confirmPermission}
      />
    </div>
  );
}
