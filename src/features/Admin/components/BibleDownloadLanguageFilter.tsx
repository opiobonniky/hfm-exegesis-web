import { tt } from '@/components/languages/hardcodedTranslate';
import { Combobox } from '@/components/ui/combobox';
import { ALL_BIBLE_DOWNLOAD_LANGUAGES } from '../constants/bibleDownloads';
import type { BibleDownloadLanguageFilterProps } from '../types';

export function BibleDownloadLanguageFilter({ value, options, onChange }: BibleDownloadLanguageFilterProps) {
  return (
    <Combobox
      ariaLabel={tt('Filter by language')}
      value={value}
      onChange={onChange}
      clearable={false}
      options={[
        { value: ALL_BIBLE_DOWNLOAD_LANGUAGES, label: tt('All languages') },
        ...options.map(({ code, name }) => ({ value: code, label: name })),
      ]}
      placeholder={tt('Select language')}
      searchPlaceholder={tt('Search languages…')}
      width="w-36 shrink-0 sm:w-48"
    />
  );
}
