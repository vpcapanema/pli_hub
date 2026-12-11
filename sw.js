const CACHE_VERSION = "pli-hub-v16";

const PRECACHE = [
  "/pli-hub/",
  "/pli-hub/index.html",
  "/pli-hub/manifest.webmanifest",
  "/pli-hub/icons/icon-192.png",
  "/pli-hub/icons/icon-512.png",
  "/pli-hub/icons/aplicacoes/acidentes-der.svg",
  "/pli-hub/icons/aplicacoes/aderencia.svg",
  "/pli-hub/icons/aplicacoes/ahp.svg",
  "/pli-hub/icons/aplicacoes/densidade.svg",
  "/pli-hub/icons/aplicacoes/embarcadores.svg",
  "/pli-hub/icons/aplicacoes/fad-stats.svg",
  "/pli-hub/icons/aplicacoes/hazardtrack.svg",
  "/pli-hub/icons/aplicacoes/infosiga.svg",
  "/pli-hub/icons/aplicacoes/quociente.svg",
  "/pli-hub/icons/aplicacoes/reporta.svg",
  "/pli-hub/icons/aplicacoes/sicard.png",
  "/pli-hub/icons/aplicacoes/sigma.svg",
  "/pli-hub/icons/aplicacoes/smart-router.svg",
  "/pli-hub/icons/aplicacoes/midia.svg",
  "/pli-hub/imagens/aplicacoes/acidentes-der.jpg",
  "/pli-hub/imagens/aplicacoes/aderencia.jpg",
  "/pli-hub/imagens/aplicacoes/ahp.jpg",
  "/pli-hub/imagens/aplicacoes/densidade.jpg",
  "/pli-hub/imagens/aplicacoes/embarcadores.jpg",
  "/pli-hub/imagens/aplicacoes/fad-stats.jpg",
  "/pli-hub/imagens/aplicacoes/hazardtrack.jpg",
  "/pli-hub/imagens/aplicacoes/infosiga.jpg",
  "/pli-hub/imagens/aplicacoes/midia.jpg",
  "/pli-hub/imagens/aplicacoes/quociente.jpg",
  "/pli-hub/imagens/aplicacoes/reporta.jpg",
  "/pli-hub/imagens/aplicacoes/sicard.jpg",
  "/pli-hub/imagens/aplicacoes/sigma.jpg",
  "/pli-hub/imagens/aplicacoes/smart-router.jpg",
  "/pli-hub/relatorios_d11.html",
  "/pli-hub/aderencia_d11c_09_e_d11c_18_tdr_pli.html",
  "/pli-hub/sumario_resultados_temas_d11.html",
  "/pli-hub/carteira_projetos_d11c_09_18.html",
  "/pli-hub/sistematizacao_temas_d11_pli.html",
  "/pli-hub/resumo_metodologia_temas_d11.html",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) => {
      const requests = PRECACHE.map((url) => new Request(url, { cache: "reload" }));
      return cache.addAll(requests);
    }),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => key !== CACHE_VERSION).map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((response) => {
          if (response && response.status === 200 && response.type === "basic") {
            const copy = response.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => cached);

      return cached || networkFetch;
    }),
  );
});
