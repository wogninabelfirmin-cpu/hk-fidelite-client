// Service worker de la carte fidélité : permet l'installation et l'ouverture rapide.
// Les points viennent toujours du serveur (jamais d'une copie en cache).
const CACHE = "carte-fidelite-v1";
const FICHIERS = ["./index%20(5).html", "./manifest.json", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FICHIERS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((cles) => Promise.all(cles.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  // On ne touche qu'aux fichiers du site (pas aux appels vers le serveur des points)
  if (e.request.method !== "GET" || url.origin !== self.location.origin) return;
  // Réseau d'abord (toujours la dernière version), cache si pas de connexion
  e.respondWith(
    fetch(e.request)
      .then((rep) => {
        const copie = rep.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copie));
        return rep;
      })
      .catch(() => caches.match(e.request)),
  );
});
