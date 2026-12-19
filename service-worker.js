// Isola o cache de outros projetos publicados no mesmo domínio.
const prefix = "morHabit-" + self.registration.scope + "-";
const version = prefix + "21";
const files = [
  "./js/stats.js",
  "./js/movimentos.js",
  "./js/colecoes.js",
  "./js/agua.js",
  "./js/quarto.js",
  "./js/treino.js",
  "./js/carinho.js",
  "./js/falas.js",
  "./js/loja.js",
  "./js/clima.js",
  "./js/ambientes.js",
  "./js/agenda.js",
  "./",
  "./index.html",
  "./app.js",
  "./styles.css",
  "./manifest.json",
  "./icons/deer.svg",
  "./icons/apple-touch-icon.png",
  "./icons/maskable.png",
  "./icons/192.png",
  "./icons/512.png",
];
const urls = files.map((file) => new URL(file, self.registration.scope).href);
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(version)
      .then((cache) =>
        cache.addAll(
          files.map((path) => new Request(path, { cache: "reload" })),
        ),
      ),
  );
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith(prefix) && key !== version)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});
self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || !urls.includes(request.url)) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(version);
      return (await cache.match(request)) || fetch(request);
    })(),
  );
});
self.addEventListener("message", (e) => {
  if (e.data === "update") self.skipWaiting();
});
