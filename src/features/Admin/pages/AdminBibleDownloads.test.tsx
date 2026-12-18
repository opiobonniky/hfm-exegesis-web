import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterAll, beforeAll, expect, it, vi } from 'vitest';
import { bibleDownloadsApi } from '../services/bibleDownloadsApi';
import { useLanguage } from '@/components/languages/languageProvider';
import AdminBibleDownloads from './AdminBibleDownloads';

vi.mock('../services/bibleDownloadsApi', () => ({
  bibleDownloadsApi: { list: vi.fn(), update: vi.fn() },
}));
vi.mock('@/components/languages/hardcodedTranslate', () => ({ tt: (text: string) => text }));
vi.mock('@/components/languages/languageProvider', () => ({ useLanguage: vi.fn(() => ({ lang: 'en' })) }));

beforeAll(() => {
  vi.stubGlobal('ResizeObserver', class {
    observe() {}
    unobserve() {}
    disconnect() {}
  });
  Object.defineProperty(Element.prototype, 'scrollIntoView', { configurable: true, value: vi.fn() });
});

afterAll(() => {
  vi.unstubAllGlobals();
  Reflect.deleteProperty(Element.prototype, 'scrollIntoView');
});

it('confirms permission before enabling NKJV and saves disable immediately', async () => {
  vi.mocked(useLanguage).mockReturnValue({ lang: 'en' } as ReturnType<typeof useLanguage>);
  vi.mocked(bibleDownloadsApi.list).mockResolvedValue({
    success: true,
    returnCode: 200,
    returnData: [{
      id: 'NKJV', name: 'New King James Version (NKJV)', language: 'en', languageName: 'English',
      available: true, downloadEnabled: false, requiresPermissionConfirmation: true,
    }],
  });
  vi.mocked(bibleDownloadsApi.update)
    .mockResolvedValueOnce({ success: true, returnCode: 200, returnData: { id: 'NKJV', downloadEnabled: true } })
    .mockResolvedValueOnce({ success: true, returnCode: 200, returnData: { id: 'NKJV', downloadEnabled: false } });

  render(<AdminBibleDownloads />);
  const toggle = await screen.findByRole('switch', { name: /enable download.*NKJV/i });
  fireEvent.click(toggle);
  expect(bibleDownloadsApi.update).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'Confirm permission and enable' }));
  expect(bibleDownloadsApi.update).toHaveBeenCalledWith({ id: 'NKJV', enabled: true, confirmPermission: true });
  await waitFor(() => expect(toggle).toBeChecked());
  fireEvent.click(toggle);
  expect(bibleDownloadsApi.update).toHaveBeenLastCalledWith({ id: 'NKJV', enabled: false });
  await waitFor(() => expect(toggle).not.toBeChecked());
});

it('defaults to the current language and lets admins search for another language or show all', async () => {
  vi.mocked(useLanguage).mockReturnValue({ lang: 'fr' } as ReturnType<typeof useLanguage>);
  const availability = { available: true, downloadEnabled: true, requiresPermissionConfirmation: false };
  vi.mocked(bibleDownloadsApi.list).mockResolvedValue({
    success: true,
    returnCode: 200,
    returnData: [
      { ...availability, id: 'Berean', name: 'Berean Standard Bible', language: 'en', languageName: 'English' },
      { ...availability, id: 'French', name: 'French Bible', language: 'fr', languageName: 'French' },
    ],
  });

  render(<AdminBibleDownloads />);
  await screen.findByRole('heading', { name: 'French Bible' });
  const filter = screen.getByRole('combobox', { name: 'Filter by language' });
  expect(filter).toHaveTextContent('French');
  expect(screen.queryByRole('heading', { name: 'Berean Standard Bible' })).not.toBeInTheDocument();
  fireEvent.click(filter);
  fireEvent.click(screen.getByRole('option', { name: 'All languages' }));
  expect(screen.getByRole('heading', { name: 'Berean Standard Bible' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'French Bible' })).toBeInTheDocument();
  fireEvent.click(filter);
  fireEvent.change(screen.getByPlaceholderText('Search languages…'), { target: { value: 'Eng' } });
  expect(screen.queryByRole('option', { name: 'French' })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('option', { name: 'English' }));
  expect(filter).toHaveTextContent('English');
  expect(screen.queryByRole('heading', { name: 'French Bible' })).not.toBeInTheDocument();
});
