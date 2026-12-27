declare global {
  interface Window {
    google?: typeof google;
    __aeroriderMaps?: Promise<typeof google>;
  }
}

export function loadGoogleMaps(apiKey: string): Promise<typeof google> {
  if (window.google?.maps) return Promise.resolve(window.google);
  if (window.__aeroriderMaps) return window.__aeroriderMaps;

  window.__aeroriderMaps = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&v=weekly`;
    script.async = true;
    script.defer = true;
    script.onload = () =>
      window.google?.maps ? resolve(window.google) : reject(new Error('Maps failed'));
    script.onerror = () => reject(new Error('Maps script error'));
    document.head.appendChild(script);
  });

  return window.__aeroriderMaps;
}
