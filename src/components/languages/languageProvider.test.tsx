import { useState } from 'react';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';
import { LanguageProvider, useLanguage } from './languageProvider';

let pack: { stage: string; pack: object | null } = { stage: 'ready', pack: {} };
let packByLanguage: Record<string, { stage: string; pack: object | null }> = {};
let uiDictionary = new Map<string, string>();
const packListeners = new Set<() => void>();
const { loadGoogleTranslateMock } = vi.hoisted(() => ({ loadGoogleTranslateMock: vi.fn(async () => undefined) }));
vi.mock('@/services/publicReadingPacks', () => ({
  getPublicPackState: (_kind: string, language: string) => packByLanguage[language] ?? pack,
  subscribePublicPacks: (listener: () => void) => { packListeners.add(listener); return () => packListeners.delete(listener); },
  syncPublicPack: async () => undefined,
  getPackedUiDictionary: () => uiDictionary,
}));
vi.mock('./googleTranslate', () => ({
  applyGoogleLanguage: vi.fn(),
  primeGoogleLanguage: vi.fn(),
  loadGoogleTranslate: loadGoogleTranslateMock,
  waitForGoogleTranslation: async () => undefined,
  GOOGLE_TRANSLATE_ELEMENT_ID: 'google_translate_element',
}));

function Form() {
  const { lang, setLanguage } = useLanguage();
  const [draft, setDraft] = useState('');
  return <>
    <input aria-label="Draft" value={draft} onChange={event => setDraft(event.target.value)} />
    <button onClick={() => setLanguage('fr')}>French</button>
    <button onClick={() => setLanguage('en')}>English</button>
    <output>{lang}</output>
  </>;
}

function LocalizedCopy() {
  const { t, lang } = useLanguage();
  return <p>{lang}:{t.common.save}</p>;
}

afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); loadGoogleTranslateMock.mockReset().mockResolvedValue(undefined); localStorage.clear(); pack = { stage: 'ready', pack: {} }; packByLanguage = {}; uiDictionary = new Map(); packListeners.clear(); });

it('uses a cached preferred language before rendering the app', () => {
  localStorage.setItem('exegesis-language', 'ko');
  pack = { stage: 'ready', pack: {} };
  uiDictionary = new Map([['Save', '저장']]);
  render(<MemoryRouter><LanguageProvider><LocalizedCopy /></LanguageProvider></MemoryRouter>);
  expect(screen.getByText('ko:저장')).toBeInTheDocument();
  expect(document.documentElement.lang).toBe('ko');
});

it('keeps the English app hidden while the preferred-language pack is unresolved', async () => {
  localStorage.setItem('exegesis-language', 'ko');
  pack = { stage: 'idle', pack: null };
  render(<MemoryRouter><LanguageProvider><LocalizedCopy /></LanguageProvider></MemoryRouter>);
  expect(screen.getByText(/^ko:/)).toBeInTheDocument();
  expect(screen.getByTestId('localized-app')).toHaveAttribute('aria-hidden', 'true');
  expect(screen.getByRole('status')).toHaveTextContent('한국어');

  pack = { stage: 'ready', pack: {} };
  uiDictionary = new Map([['Save', '저장']]);
  act(() => packListeners.forEach(listener => listener()));
  await waitFor(() => expect(screen.getByText('ko:저장')).toBeInTheDocument());
});

it('offers retry or English instead of exposing English after translation fails', async () => {
  localStorage.setItem('exegesis-language', 'ko');
  pack = { stage: 'failed', pack: null };
  loadGoogleTranslateMock.mockRejectedValueOnce(new Error('blocked'));
  render(<MemoryRouter><LanguageProvider><LocalizedCopy /></LanguageProvider></MemoryRouter>);
  expect(await screen.findByRole('button', { name: /English/i })).toBeInTheDocument();
  expect(screen.getByTestId('localized-app')).toHaveAttribute('aria-hidden', 'true');
});

it('uses the first supported browser preference when no saved language exists', () => {
  vi.stubGlobal('navigator', { language: 'zz-ZZ', languages: ['zz-ZZ', 'ko-KR'] });
  render(<MemoryRouter><LanguageProvider><LocalizedCopy /></LanguageProvider></MemoryRouter>);
  expect(screen.getByText('ko:Save')).toBeInTheDocument();
  expect(document.documentElement.lang).toBe('ko');
});

it('switches installed languages in place without an alert or discarding a form draft', async () => {
  localStorage.setItem('exegesis-language', 'en');
  const reload = vi.fn();
  const confirm = vi.spyOn(window, 'confirm');
  vi.stubGlobal('location', { ...window.location, reload });
  render(<MemoryRouter><LanguageProvider><Form /></LanguageProvider></MemoryRouter>);
  const user = userEvent.setup();
  await user.type(screen.getByLabelText('Draft'), 'Unsaved reflection');
  await user.click(screen.getByRole('button', { name: 'French' }));
  expect(screen.getByText('fr')).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'English' }));
  expect(screen.getByText('en')).toBeInTheDocument();
  expect(screen.getByLabelText('Draft')).toHaveValue('Unsaved reflection');
  expect(confirm).not.toHaveBeenCalled();
  expect(reload).not.toHaveBeenCalled();
});

it('shows the loading screen until a newly selected language is ready', async () => {
  localStorage.setItem('exegesis-language', 'en');
  render(<MemoryRouter><LanguageProvider><Form /></LanguageProvider></MemoryRouter>);
  const user = userEvent.setup();
  packByLanguage.fr = { stage: 'idle', pack: null };
  await user.click(screen.getByRole('button', { name: 'French' }));
  expect(screen.getByTestId('localized-app')).toHaveAttribute('aria-hidden', 'true');
  expect(screen.getByRole('status')).toHaveTextContent('Français');

  packByLanguage.fr = { stage: 'ready', pack: {} };
  act(() => packListeners.forEach(listener => listener()));
  await waitFor(() => expect(screen.getByTestId('localized-app')).toHaveAttribute('aria-hidden', 'false'));
  expect(screen.queryByRole('status', { name: /Français/ })).not.toBeInTheDocument();
});

it('reloads without an alert after Google has translated the page', async () => {
  localStorage.setItem('exegesis-language', 'fr');
  pack = { stage: 'failed', pack: null };
  loadGoogleTranslateMock.mockResolvedValue(undefined);
  const reload = vi.fn();
  const confirm = vi.spyOn(window, 'confirm');
  vi.stubGlobal('location', { ...window.location, reload });
  const view = () => <MemoryRouter><LanguageProvider><Form /></LanguageProvider></MemoryRouter>;
  const { rerender } = render(view());
  const user = userEvent.setup();
  await screen.findByLabelText('Draft');
  await user.type(screen.getByLabelText('Draft'), 'Still unsaved');
  pack = { stage: 'ready', pack: {} };
  rerender(view());
  await user.click(screen.getByRole('button', { name: 'English' }));
  await waitFor(() => expect(reload).toHaveBeenCalled());
  expect(confirm).not.toHaveBeenCalled();
});
