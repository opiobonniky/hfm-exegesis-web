import { useCallback, useEffect, useState } from 'react';
import { tt } from '@/components/languages/hardcodedTranslate';
import { useLanguage } from '@/components/languages/languageProvider';
import { LANGUAGE_NAMES } from '@/components/languages/type';
import { getBibleCatalogLanguage } from '@/features/Bible/services/freeBibleTranslations';
import { useToast } from '@/hooks/use-toast';
import { ALL_BIBLE_DOWNLOAD_LANGUAGES } from '../constants/bibleDownloads';
import { bibleDownloadsApi } from '../services/bibleDownloadsApi';
import type { BibleDownloadEdition, BibleDownloadSetting } from '../types';

export function useAdminBibleDownloads() {
  const { toast } = useToast();
  const { lang } = useLanguage();
  const [editions, setEditions] = useState<BibleDownloadEdition[]>([]);
  const [search, setSearch] = useState('');
  const [selectedLanguage, setLanguage] = useState<string>();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [permissionEdition, setPermissionEdition] = useState<BibleDownloadEdition | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const result = await bibleDownloadsApi.list();
      if (result.returnCode !== 200 || !result.returnData) throw new Error();
      setEditions(result.returnData);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function save(setting: BibleDownloadSetting) {
    if (savingId) return;
    setSavingId(setting.id);
    try {
      const result = await bibleDownloadsApi.update(setting);
      if (result.returnCode !== 200 || !result.returnData) throw new Error(result.returnMessage);
      const updated = result.returnData;
      setEditions(previous => previous.map(edition => edition.id === updated.id ? { ...edition, ...updated } : edition));
    } catch (error) {
      toast({
        title: tt('Could not save Bible download setting'),
        description: error instanceof Error ? error.message : undefined,
        variant: 'destructive',
      });
    } finally {
      setSavingId(null);
    }
  }

  function toggle(edition: BibleDownloadEdition, enabled: boolean) {
    if (enabled && edition.requiresPermissionConfirmation) {
      setPermissionEdition(edition);
      return;
    }
    void save({ id: edition.id, enabled });
  }

  function confirmPermission() {
    if (!permissionEdition) return;
    setPermissionEdition(null);
    void save({ id: permissionEdition.id, enabled: true, confirmPermission: true });
  }

  const query = search.trim().toLowerCase();
  const currentLanguage = getBibleCatalogLanguage(lang);
  const language = selectedLanguage ?? currentLanguage;
  const languageNames = new Map([[currentLanguage, LANGUAGE_NAMES[lang]]]);
  for (const edition of editions) {
    languageNames.set(getBibleCatalogLanguage(edition.language), edition.languageName);
  }
  const languages = Array.from(languageNames, ([code, name]) => ({ code, name }))
    .sort((left, right) => left.name.localeCompare(right.name, lang));
  const visibleEditions = editions.filter(edition =>
    (language === ALL_BIBLE_DOWNLOAD_LANGUAGES || getBibleCatalogLanguage(edition.language) === language) &&
    [edition.id, edition.name, edition.languageName].some(value => value.toLowerCase().includes(query)),
  );

  return {
    editions: visibleEditions, search, setSearch, language, languages, setLanguage, loading, loadError, retry: load, savingId, toggle,
    permissionEdition, cancelPermission: () => setPermissionEdition(null), confirmPermission,
  };
}
