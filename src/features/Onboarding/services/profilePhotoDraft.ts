const CACHE_NAME = "exegesis-signup-photos-v1";

function photoKey(email: string) {
  return `${window.location.origin}/onboarding/photo-draft/${encodeURIComponent(email.trim().toLowerCase())}`;
}

export async function loadProfilePhotoDraft(email: string): Promise<string | null> {
  try {
    const response = await window.caches.match(photoKey(email), { cacheName: CACHE_NAME });
    return response ? await response.text() : null;
  } catch {
    return null;
  }
}

export async function saveProfilePhotoDraft(email: string, photo: string | null): Promise<void> {
  try {
    const cache = await window.caches.open(CACHE_NAME);
    const key = photoKey(email);
    if (photo) await cache.put(key, new Response(photo));
    else await cache.delete(key);
  } catch {
    // The photo stays in memory when browser storage is unavailable.
  }
}
