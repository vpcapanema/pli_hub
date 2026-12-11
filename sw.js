const CACHE_VERSION = "pli-hub-v23";

const PRECACHE = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./fonts/card-titles.css",
  "./fonts/montserrat-italic.woff2",
  "./fonts/montserrat-normal.woff2",
  "./fonts/rawline-400.woff2",
  "./fonts/rawline-500.woff2",
  "./fonts/rawline-600.woff2",
  "./fonts/rawline-700.woff2",
  "./fonts/rawline-800.woff2",
  "./fonts/rawline-900.woff2",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/aplicacoes/der-fundo-escuro.png",
  "./icons/aplicacoes/aderencia-fundo-escuro.png",
  "./icons/aplicacoes/ahp-fundo-escuro.png",
  "./icons/aplicacoes/densidade-fundo-escuro.png",
  "./icons/aplicacoes/embarcadores-fundo-escuro.png",
  "./icons/aplicacoes/fad-fundo-escuro.png",
  "./icons/aplicacoes/hazard-fundo-escuro.png",
  "./icons/aplicacoes/infosiga-fundo-escuro.png",
  "./icons/aplicacoes/qv-fundo-escuro.png",
  "./icons/aplicacoes/reporta-fundo-escuro.png",
  "./icons/aplicacoes/sicard-fundo-escuro.png",
  "./icons/aplicacoes/sigma-fundo-escuro.png",
  "./icons/aplicacoes/router-fundo-escuro.png",
  "./icons/aplicacoes/midia.svg",
  "./imagens/aplicacoes/acidentes-der.jpg",
  "./imagens/aplicacoes/aderencia.jpg",
  "./imagens/aplicacoes/ahp.jpg",
  "./imagens/aplicacoes/densidade.jpg",
  "./imagens/aplicacoes/embarcadores.jpg",
  "./imagens/aplicacoes/fad-stats.jpg",
  "./imagens/aplicacoes/hazardtrack.jpg",
  "./imagens/aplicacoes/infosiga.jpg",
  "./imagens/aplicacoes/midia.jpg",
  "./imagens/aplicacoes/quociente.jpg",
  "./imagens/aplicacoes/reporta.jpg",
  "./imagens/aplicacoes/sicard.jpg",
  "./imagens/aplicacoes/sigma.jpg",
  "./imagens/aplicacoes/smart-router.jpg",
  "./relatorios_d11.html",
  "./aderencia_d11c_09_e_d11c_18_tdr_pli.html",
  "./sumario_resultados_temas_d11.html",
  "./carteira_projetos_d11c_09_18.html",
  "./sistematizacao_temas_d11_pli.html",
  "./resumo_metodologia_temas_d11.html",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) => {
      const requests = PRECACHE.map((path) => new Request(new URL(path, self.registration.scope), { cache: "reload" }));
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
          keys.filter((key) => key.startsWith("pli-hub-") && key !== CACHE_VERSION).map((key) => caches.delete(key)),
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
