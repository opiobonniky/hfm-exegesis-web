import { afterEach, describe, expect, it, vi } from 'vitest';
import { applyGoogleLanguage, waitForGoogleTranslation } from './googleTranslate';

describe('applyGoogleLanguage', () => {
  afterEach(() => {
    document.querySelector('.goog-te-combo')?.remove();
    document.cookie = 'googtrans=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/';
  });

  it('drives the hidden Google selector for French', () => {
    const selector = document.createElement('select');
    selector.className = 'goog-te-combo';
    selector.innerHTML = '<option value=""></option><option value="fr">French</option>';
    const changed = vi.fn();
    selector.addEventListener('change', changed);
    document.body.appendChild(selector);

    expect(applyGoogleLanguage('fr')).toBe(true);
    expect(selector.value).toBe('fr');
    expect(changed).toHaveBeenCalledOnce();
    expect(document.cookie).toContain('googtrans=/en/fr');
  });

  it('maps Filipino to Google\'s tl language code', () => {
    const selector = document.createElement('select');
    selector.className = 'goog-te-combo';
    selector.innerHTML = '<option value=""></option><option value="tl">Filipino</option>';
    document.body.appendChild(selector);

    expect(applyGoogleLanguage('fil')).toBe(true);
    expect(selector.value).toBe('tl');
  });

  it.each([
    ['kok', 'gom'],
    ['mni', 'mni-Mtei'],
  ] as const)('maps %s to Google\'s %s language code', (language, googleCode) => {
    const selector = document.createElement('select');
    selector.className = 'goog-te-combo';
    selector.innerHTML = `<option value=""></option><option value="${googleCode}">${language}</option>`;
    document.body.appendChild(selector);

    expect(applyGoogleLanguage(language)).toBe(true);
    expect(selector.value).toBe(googleCode);
    expect(document.cookie).toContain(`googtrans=/en/${googleCode}`);
  });

  it('returns false while the Google selector is not ready', () => {
    expect(applyGoogleLanguage('fr')).toBe(false);
  });

  it('waits for translated app content rather than translated text outside the app', async () => {
    vi.useFakeTimers();
    const app = document.createElement('div');
    const outside = document.createElement('font');
    outside.setAttribute('style', 'vertical-align: inherit');
    outside.textContent = 'Translated loading screen';
    document.body.append(outside, app);
    const pending = waitForGoogleTranslation(app, 25);
    const rejection = expect(pending).rejects.toThrow('Google Translate did not translate page text');
    await vi.advanceTimersByTimeAsync(25);
    await rejection;
    vi.useRealTimers();
    outside.remove();
    app.remove();
  });
});
