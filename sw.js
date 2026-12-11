// Neon Devre çevrimdışı önbellek. Oyunu güncellediğinde SURUM'u artır (ör. nd-v2).
const SURUM = 'nd-v1';
const DOSYALAR = ['./', 'index.html', 'logic.js', 'levels.js', 'manifest.webmanifest',
  'lib/three.module.min.js', 'lib/addons/postprocessing/EffectComposer.js', 'lib/addons/postprocessing/RenderPass.js',
  'lib/addons/postprocessing/UnrealBloomPass.js', 'lib/addons/postprocessing/OutputPass.js', 'lib/addons/postprocessing/ShaderPass.js',
  'lib/addons/postprocessing/MaskPass.js', 'lib/addons/postprocessing/Pass.js', 'lib/addons/shaders/CopyShader.js',
  'lib/addons/shaders/LuminosityHighPassShader.js', 'lib/addons/shaders/OutputShader.js', 'lib/addons/utils/BufferGeometryUtils.js',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'icons/favicon-32.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(SURUM).then(c => c.addAll(DOSYALAR)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== SURUM).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const same = url.origin === location.origin;
  // Kendi dosyalarımız: önce ağ (güncel sürüm), ağ yoksa önbellek
  if (same && (req.mode === 'navigate' || /\.(html|js|webmanifest)$/.test(url.pathname) && !url.pathname.includes('/lib/'))) {
    e.respondWith(fetch(req).then(r => { const k = r.clone(); caches.open(SURUM).then(c => c.put(req.mode === 'navigate' ? 'index.html' : req, k)); return r; })
      .catch(() => caches.match(req.mode === 'navigate' ? 'index.html' : req)));
    return;
  }
  // Kütüphane, ikon ve yazı tipleri: önce önbellek
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r && (r.ok || r.type === 'opaque') && (same || url.hostname.endsWith('gstatic.com') || url.hostname.endsWith('googleapis.com'))) {
      const k = r.clone(); caches.open(SURUM).then(c => c.put(req, k));
    }
    return r;
  })));
});
