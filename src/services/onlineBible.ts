export const subscriptionEditions = ['AMP', 'NASB1995', 'NLT'];
export const isOnlineBible = (id: string) => subscriptionEditions.includes(id);

// Load the provider's web reporting SDK only when its Scripture is displayed.
// https://docs.api.bible/resources/fair-use/
type Fums = (event: 'trackView', token: string) => void;
let tracker: Promise<Fums> | undefined;

export function reportChapterView(token: string) {
  tracker ??= new Promise<Fums>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://pkg.api.bible/fumsV3.min.js';
    script.async = true;
    script.onload = () => {
      const { fums } = window as Window & { fums?: Fums };
      if (fums) resolve(fums);
      else reject();
    };
    script.onerror = () => reject();
    document.head.appendChild(script);
  });
  void tracker.then(track => track('trackView', token)).catch(() => {
    tracker = undefined;
    console.warn('API.Bible view reporting unavailable');
  });
}
