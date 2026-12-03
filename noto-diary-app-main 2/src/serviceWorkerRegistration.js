// Register the service worker only for production builds.
export function register() {
  if (process.env.NODE_ENV === 'production' && 'serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      const serviceWorkerUrl = `${process.env.PUBLIC_URL}/service-worker.js`;

      navigator.serviceWorker.register(serviceWorkerUrl).catch((error) => {
        console.error('Service worker registration failed:', error);
      });
    });
  }
}
