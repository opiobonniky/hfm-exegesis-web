import { sendGetRequest, sendPostRequest } from '@/services/api';
import type { BibleDownloadEdition, BibleDownloadSetting } from '../types';

export const bibleDownloadsApi = {
  list: () => sendGetRequest<BibleDownloadEdition[]>('admin', 'bible-downloads'),
  update: (setting: BibleDownloadSetting) =>
    sendPostRequest<Pick<BibleDownloadEdition, 'id' | 'downloadEnabled'>>('admin', 'bible-downloads', setting),
};
