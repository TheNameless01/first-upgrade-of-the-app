const CACHE_NAME = 'anatomia-atlas-v4';
const CORE_ASSETS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/icons/icon.svg',
  '/models/dog/skeletal.glb',
  '/models/dog/muscular.glb',
  '/models/dog/visceral.glb',
  '/models/dog/integumentary.glb',
  '/draco/draco_decoder.js',
  '/draco/draco_decoder.wasm',
  '/draco/draco_wasm_wrapper.js',
];

function isAudioAssetPath(pathname) {
  return (
    pathname.startsWith('/audio/') &&
    (pathname.endsWith('.ogg') || pathname.endsWith('.mp3') || pathname.endsWith('.m4a'))
  );
}

async function createAudioResponse(fullResponse, rangeHeader) {
  if (!rangeHeader) {
    return fullResponse;
  }
  const match = /^bytes=(\d+)-(\d*)$/i.exec(rangeHeader.trim());
  if (!match) {
    return fullResponse;
  }
  const buf = await fullResponse.arrayBuffer();
  const total = buf.byteLength;
  const start = Math.min(Number(match[1]), Math.max(0, total - 1));
  const requestedEnd = match[2] ? Number(match[2]) : total - 1;
  const end = Math.min(Math.max(start, requestedEnd), total - 1);
  const sliced = buf.slice(start, end + 1);
  const contentType = fullResponse.headers.get('Content-Type') || 'audio/ogg';

  return new Response(sliced, {
    status: 206,
    statusText: 'Partial Content',
    headers: {
      'Content-Type': contentType,
      'Content-Range': `bytes ${start}-${end}/${total}`,
      'Accept-Ranges': 'bytes',
      'Content-Length': String(sliced.byteLength),
    },
  });
}

async function handleAudioRequest(request, pathname) {
  const cache = await caches.open(CACHE_NAME);
  const rangeHeader = request.headers.get('Range');
  const cached = await cache.match(pathname);
  if (cached) {
    return createAudioResponse(cached, rangeHeader);
  }

  // Lazy-fetch complete audio file so it works reliably offline even when browser initiates with Range bytes=0-
  const fullResponse = await fetch(pathname, { cache: 'no-store' });
  if (fullResponse.ok && fullResponse.status === 200) {
    await cache.put(pathname, fullResponse.clone());
    return createAudioResponse(fullResponse, rangeHeader);
  }
  return fetch(request);
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  if (isAudioAssetPath(url.pathname)) {
    event.respondWith(handleAudioRequest(event.request, url.pathname));
    return;
  }

  // Network-first for HTML navigation so updates never stay stuck on stale hashed chunk references.
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response.ok && response.status !== 206) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('/index.html', clone));
          }
          return response;
        })
        .catch(() => caches.match('/index.html').then((cached) => cached || caches.match('/'))),
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((response) => {
        if (response.ok && response.status !== 206) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      });
    }),
  );
});
