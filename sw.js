const CACHE = "six-split-v195";
const ASSETS = ["./", "./index.html", "./manifest.json", "./icon.svg", "./icon-maskable.svg"];

self.addEventListener("install", (e) => {
  // Precache bypassing the HTTP cache so a new worker never installs
  // a stale copy of the page (GitHub Pages serves max-age=600).
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(ASSETS.map((u) => new Request(u, { cache: "reload" }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;

  const isPage = e.request.mode === "navigate" ||
    url.pathname.endsWith("/") ||
    url.pathname.endsWith("/index.html");

  if (isPage) {
    // Network-first, revalidating past the HTTP cache, so publishes
    // show up on the next load instead of after cache expiry.
    // Falls back to the cached page when offline.
    e.respondWith(
      fetch(url.href, { cache: "no-cache", credentials: "same-origin" })
        .then((r) => {
          if (r.ok) {
            const copy = r.clone();
            caches.open(CACHE).then((c) => {
              c.put("./index.html", copy.clone());
              c.put("./", copy);
            });
          }
          return r;
        })
        .catch(() => caches.match("./index.html").then((hit) => hit || caches.match("./")))
    );
    return;
  }

  // Cache-first for static same-origin assets (icon.svg, manifest.json).
  e.respondWith(
    caches.match(e.request).then((hit) =>
      hit || fetch(e.request).then((r) => {
        if (r.ok) {
          const copy = r.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
        return r;
      })
    )
  );
});
/* v84 fix training level load order */

/* v87 emerald go, complete day color */

/* v88 complete always day color */

/* v89 font consistency audit */

/* v91 beginner trim 15/18/18 */

/* v92 smart rest reset */

/* v93 rest logged card, no Start push on rest day */

/* v94 rest day header Today Rest, Legs tomorrow */

/* v95 Moon Rung rest mark, calendar tile and Today title */

/* v97 anonymous Mixpanel profile so users appear

/* v99 moon under REST in History calendar tile */

/* v102 safer install flow, transfer code, More Your progress */

/* v107 rung signature copy, plain workout wording */

/* v109 canonical ladder proportions, Today icon and hero slash */

/* Phone notifications, private preview. The backend sends web
   push; this shows the normal banner and lock-screen note. */
self.addEventListener("push", (e) => {
  let data = {};
  try { data = e.data ? e.data.json() : {}; } catch (err) {}
  const title = data.title || "6/SPLIT";
  e.waitUntil(self.registration.showNotification(title, {
    body: data.body || "Climb at your pace.",
    icon: "./icon-192.png",
    badge: "./icon-192.png",
    tag: "six-split-" + (data.type || "note"),
    data: { url: data.url || "./" },
  }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || "./";
  e.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true })
    .then((list) => {
      for (const c of list) if ("focus" in c) return c.focus();
      return clients.openWindow(url);
    }));
});
