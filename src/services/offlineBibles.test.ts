import { afterEach, expect, it, vi } from 'vitest';
import { createHash, webcrypto } from 'node:crypto';
import { TextEncoder } from 'node:util';
import { loadOfflineBible, parseBibleXml } from './offlineBibles';

const xml = '<bible><book number="1"><chapter number="1"><verse number="1">In the beginning &amp; forever</verse></chapter></book></bible>';
const metadata = { id: 'KJV', fileId: 'EnglishKJVBible', sha256: 'a'.repeat(64), bookCount: 1, chapterCount: 1, verseCount: 1 };
afterEach(() => vi.unstubAllGlobals());
it('parses both supported XML formats without changing edition text', () => {
  expect(parseBibleXml(xml, metadata)[0]).toMatchObject({ bookName: 'Genesis', chapterNumber: 1, verses: [{ verseNumber: 1, text: 'In the beginning & forever' }] });
  expect(parseBibleXml('<bible><b n="Genesis"><c n="1"><v n="1">Word</v></c></b></bible>', metadata)[0].verses[0].text).toBe('Word');
});
it('rejects missing content, duplicates, malformed XML and external entity declarations', () => {
  for (const invalid of [xml.replace('</chapter>', '<verse number="1">Duplicate</verse></chapter>'), xml.replace('number="1">In', 'number="0">In'), '<bible>', '<!DOCTYPE bible><bible/>']) {
    expect(() => parseBibleXml(invalid, metadata)).toThrow();
  }
  expect(() => parseBibleXml(xml, { ...metadata, verseCount: 2 })).toThrow('coverage');
});
it('reads a previously installed edition without downloading it again', async () => {
  vi.stubGlobal('crypto', webcrypto);
  vi.stubGlobal('TextEncoder', TextEncoder);
  const hash = createHash('sha256').update(xml).digest('hex');
  const match = vi.fn().mockResolvedValue({
    json: async () => ({ requestedId: 'KJV', metadata, xml, sha256: metadata.sha256 }),
  });
  vi.stubGlobal('caches', { open: async () => ({ match }) });
  const fetcher = vi.fn();
  vi.stubGlobal('fetch', fetcher);

  await expect(loadOfflineBible('KJV')).resolves.toBeUndefined();
  match.mockResolvedValue({ json: async () => ({ requestedId: 'KJV', metadata, xml, sha256: hash }) });
  expect((await loadOfflineBible('KJV'))?.[0].verses[0].text).toContain('beginning');
  expect(fetcher).not.toHaveBeenCalled();
});
