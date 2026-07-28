/* =============================================================
   Receitas da Avó Alice — Service Worker
   -------------------------------------------------------------
   Estratégia:
     · receitas.json e HTML  → REDE PRIMEIRO  (vê já as alterações)
     · fontes, ícones, capa  → CACHE PRIMEIRO (rápido e offline)
   Sem rede? Serve o que tiver em cache. A app nunca fica em branco.
   ============================================================= */

const VERSAO = "alice-v1";          // ← subir o número força limpeza total da cache
const CACHE  = `receitas-${VERSAO}`;

const ESSENCIAIS = [
  "./",
  "./index.html",
  "./receitas.json",
  "./manifest.json",
  "./capa.jpg",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/maskable-192.png",
  "./icons/maskable-512.png",
  "./icons/apple-touch-icon.png",
  "./icons/favicon.png"
];

/* ---------- Instalação ---------- */
self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(ESSENCIAIS))
      .catch(() => {})   // um ficheiro em falta não impede a instalação
  );
  // não fazemos skipWaiting aqui — quem manda é o utilizador (botão "Atualizar")
});

/* ---------- Ativação: apagar caches antigas ---------- */
self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    const nomes = await caches.keys();
    await Promise.all(nomes.map(n => n !== CACHE ? caches.delete(n) : null));
    await self.clients.claim();
  })());
});

/* ---------- Mensagem da página: ativar a versão nova já ---------- */
self.addEventListener("message", e => {
  if (e.data && e.data.tipo === "ATIVAR-JA") self.skipWaiting();
});

/* ---------- Interceção de pedidos ---------- */
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  const mesmaOrigem = url.origin === self.location.origin;

  // conteúdo que muda: dados e páginas → rede primeiro
  const eConteudo =
    mesmaOrigem &&
    (url.pathname.endsWith("receitas.json") ||
     url.pathname.endsWith(".html") ||
     url.pathname.endsWith("/"));

  if (eConteudo) {
    e.respondWith(redePrimeiro(req));
  } else {
    e.respondWith(cachePrimeiro(req));
  }
});

/* --- rede primeiro, cache como rede de segurança --- */
async function redePrimeiro(req) {
  const cache = await caches.open(CACHE);
  try {
    const resp = await fetch(req, { cache: "no-store" });
    if (resp && resp.ok) cache.put(req, resp.clone());
    return resp;
  } catch (err) {
    const guardada = await cache.match(req);
    if (guardada) return guardada;
    // navegação sem rede e sem cache → devolve o index guardado
    if (req.mode === "navigate") {
      const idx = await cache.match("./index.html");
      if (idx) return idx;
    }
    throw err;
  }
}

/* --- cache primeiro, atualiza em segundo plano --- */
async function cachePrimeiro(req) {
  const cache = await caches.open(CACHE);
  const guardada = await cache.match(req);

  const daRede = fetch(req)
    .then(resp => {
      if (resp && (resp.ok || resp.type === "opaque")) cache.put(req, resp.clone());
      return resp;
    })
    .catch(() => null);

  if (guardada) { daRede; return guardada; }   // serve já, refresca por trás

  const resp = await daRede;
  if (resp) return resp;
  return new Response("", { status: 504, statusText: "Sem ligação" });
}
