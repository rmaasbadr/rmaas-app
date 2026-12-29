// يشغل التطبيق بدون نت، وياخذ أحدث نسخة أول ما يكون فيه نت. غيّري الرقم لما تعدّلي الملفات.
const V = 'rmaas-10', FILES = ['./', 'index.html', 'app.css', 'core.js', 'app.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('rmaas-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
const save = (req, r) => { if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(V).then(k => k.put(req, c)); } return r; };
self.addEventListener('fetch', e => {
  const req = e.request, u = new URL(req.url), font = /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (req.method !== 'GET' || (u.origin !== location.origin && !font)) return;
  if (font) return e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => save(req, r))));
  // ملفات التطبيق: النت أول، وإذا انقطع أو تأخر 3 ثواني نستخدم المحفوظ
  const old = () => caches.open(V).then(c => c.match(req, { ignoreSearch: true }));
  const net = fetch(u.href, { cache: 'no-cache' }).then(r => r.ok ? save(u.origin + u.pathname, r) : r);
  const slow = new Promise(ok => setTimeout(ok, 3000)).then(old).then(hit => hit || net);
  e.respondWith(Promise.race([net, slow]).catch(() => old().then(hit => hit || Response.error())));
});
