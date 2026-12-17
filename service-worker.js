// Stundenverlauf · Service Worker — offline nach dem ersten Laden (Muster: Kladde-SW)
// CACHE_NAME ist versioniert: = APP_VERSION (js/stunde.mjs); die Proben prüfen die Gleichheit. URLs tragen keine Query (seit 3.1.1,
// Zero 17.12.: sonst ändert jedes Heben jedes Modul mit Importen, und ein Update lädt sie alle).
// Neuer CACHE_NAME → frischer Cache (Differenz-Update 17.12.2026): Dateien, deren Bytes schon in einem alten Cache der Familie
// liegen (gleiche SHA-256 wie in SUMMEN), werden von dort kopiert, nur der Rest kommt aus dem Netz. Fehlt eine Datei oder
// antwortet das Netz nicht mit 2xx (404, Drosselung 429), bricht der Install ab (alter Stand bleibt).
// Jedes Modul steht hier mit genau der URL, unter der es importiert wird — sonst fehlt es offline (Test _test/node/version.test.mjs).

const CACHE_NAME = 'stunde-v3.1.1';
const CACHE_FAMILIE = CACHE_NAME.slice(0, CACHE_NAME.lastIndexOf('-v') + 2);

const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
  './css/stunde.css',
  './js/stunde.mjs',
  './js/zustand.mjs',
  './js/dom.mjs',
  './js/eingabe.mjs',
  './js/einrichtung.mjs',
  './js/buehne.mjs',
  './js/austausch.mjs',
  './js/scanner.mjs',
  './js/kern/update.mjs',
  './js/phasenfenster.mjs',
  './js/bausteine.mjs',
  './js/stundenplan_ansicht.mjs',
  './js/sicherung_ansicht.mjs',
  './js/tage_ansicht.mjs',
  './logic/vorausfuellen.mjs',
  './logic/tage.mjs',
  './bilder/smiley_verstanden.png',
  './bilder/smiley_nicht_ganz.png',
  './logic/konstanten.mjs',
  './logic/plan.mjs',
  './logic/speicher.mjs',
  './logic/kurse.mjs',
  './logic/uhren.mjs',
  './logic/abgleich.mjs',
  './logic/planlink.mjs',
  './logic/auftragstext.mjs',
  './logic/bausteine_daten.mjs',
  './logic/stundentypen.mjs',
  './logic/textbausteine.mjs',
  './logic/stundenplan.mjs',
  './logic/stand_v3.mjs',
  './logic/klassenbuch.mjs',
  './logic/sicherung.mjs',
  './js/vendor/qrcode.js',
  './js/vendor/jsqr.js',
];
// SHA-256 je ASSETS-Eintrag, geschrieben von ../../pwa_diff/sw_summen.mjs (nie von Hand; der Test version.test.mjs prüft sie).
// Ein Update kopiert eine Datei aus einem alten Cache nur bei gleicher Summe, sonst holt es sie (GitHub drosselt je Adresse).
const SUMMEN = {
  "#cache": "72633c43586777de3e293171742e77bccc1fd6435cc7172e974bdf2a0fbb3594",
  "./": "17f58abb554ad7423b265b63b467336fe21cbc0fef299feee2e3a097bfd98c02",
  "./apple-touch-icon.png": "704f17b2bbf9814e38890db3c86e38ecf985b9a8ad7691ce56e39adf0c14ada8",
  "./bilder/smiley_nicht_ganz.png": "acc46833a89e1313a4970fd02f478e6f239b0abb1f50898cdd74ba965972afc4",
  "./bilder/smiley_verstanden.png": "beaedcd181c4f514dc46f7a36975973981264c208fc0a91c998253d01112b491",
  "./css/stunde.css": "ee07b34287e873626d5e353a5900c768e50001772ab0729cfa0321ed4c076665",
  "./icon-192.png": "303bfb3e5a56fdacd3af21d032f2639968eec9a516272493afe867917049b6fd",
  "./icon-512.png": "a49d33954f2ee0c3c780c0734fc808b61feabf444596b1ce9a59ce5cb742d6b0",
  "./index.html": "17f58abb554ad7423b265b63b467336fe21cbc0fef299feee2e3a097bfd98c02",
  "./js/austausch.mjs": "e90ebab83e6fa28be597e63e81197b4dd5486db27fc72ea9fb2f8513c22ccc04",
  "./js/bausteine.mjs": "785c1d5e093aeb90e45337b5dbd9f89ad6e224d74bbe3c029100a4fd0d488053",
  "./js/buehne.mjs": "52924f87b6b614fc31c7a76b5b0b9e84b9989cfd57a96f93f9c4e2c3b9b3710e",
  "./js/dom.mjs": "d19cd05f284909a164b837622db5942f5e492496d26416f73f5b8566e6ad7667",
  "./js/eingabe.mjs": "3e94709c680b60841558519d7e58cd12e140dc2103e60d7b7ed47f4761dfa9b5",
  "./js/einrichtung.mjs": "2bd5ade7bcbdb3d7ee6cf6e39070fc26122a1958c0425331d088c85a9acd2f33",
  "./js/kern/update.mjs": "53240520788077e337c9448dc704abe274488271bd884639290f0cd06c9f4dd9",
  "./js/phasenfenster.mjs": "0ac57c88112b9a3180f2696cd0cb0c0ab215d793cf7417409d4faa81c19123a1",
  "./js/scanner.mjs": "3b1591b42d9c815bda3cf29ee7b020ed6c6ab12cadaf1152070798af4cd1159c",
  "./js/sicherung_ansicht.mjs": "5f5d3895ed3dae93c00693fa7d96cc00d24bd4c5c65663dc25c4a44b8f2676d1",
  "./js/stunde.mjs": "bcdd4791a832542db25ee7e0d9f22ca19891ee748aab38c8b2f0acd9099a1ea5",
  "./js/stundenplan_ansicht.mjs": "a47e13b92e3cf7f6b3152a973c0c90fba3865a52d447ecbfa05515426152aaa2",
  "./js/tage_ansicht.mjs": "075a60c580ba5ace571c14ec56fe1d8708ac77153b1eeb8e8f84c1fa9ae35c0c",
  "./js/vendor/jsqr.js": "5560483b4187cdf7b75dd61f58a432d40d84789e58dbb7a86abfc81336f3b84a",
  "./js/vendor/qrcode.js": "63fc3e99b0818803f484f92582d8704cf39daf5146d9b02300fd9c63914fdea0",
  "./js/zustand.mjs": "de38bf1d09beda87b210ddaa3f293e9fffe7427d008332702fc8be2344882508",
  "./logic/abgleich.mjs": "a9618afc969623e0b7bb1b30cf21b371e3855a751486e30f76b40d728e0ed264",
  "./logic/auftragstext.mjs": "d9cc34119e0ceb49624ad95cc54a20882642ebeae1e814442f10ee94c34ec972",
  "./logic/bausteine_daten.mjs": "8f5086accdc177ff86ae45558d3c0a45879cd3599edd97a73d8badd05a9b0ded",
  "./logic/klassenbuch.mjs": "b0ec27093014cf55e6d8a3952a9faf4b019b397974531ffa3a15a51d8aee969e",
  "./logic/konstanten.mjs": "dbb5dcdaa4bc4b2e57ea656271938f011b4d480efa80d4a23e3b1fe960630afe",
  "./logic/kurse.mjs": "b577f5ce8cad80ef22e6ca4cf71cbde8d1da882a8ae84c15633907661c34e344",
  "./logic/plan.mjs": "fad0b519e2b8158952c85b419d44143e5e8ded3e5440e92b5375ec6c868f40e3",
  "./logic/planlink.mjs": "4826ea68348135d4772a302fe9348d4e70475635258dfa5b481a863b3f0e0815",
  "./logic/sicherung.mjs": "e0dd7d77b7e0617f3e255392f48cddeb156d6f8f2713b48f18a9d13ec124f3f4",
  "./logic/speicher.mjs": "acb9801a8c9c7e712fa0b6dd70e80770dfc5ae75232ade34cb495689f199d8c9",
  "./logic/stand_v3.mjs": "e8c45da21bc6b5cda27aafadcd5e043c4450d89e70124d33151a2904420aebf0",
  "./logic/stundenplan.mjs": "b4d761da3be7de3f2640a7d35c72a25be6d6bca98a6939ae0e44f10ba428cf01",
  "./logic/stundentypen.mjs": "6d0af7baf698bb3eb51d2e85b2cbe0577f370f564eb336849018567afaebc30e",
  "./logic/tage.mjs": "3e2206a71c0207fb78ef8e3feef4c3694b14817d3f9e33b35e986c35b8e73a81",
  "./logic/textbausteine.mjs": "5c3e4fd8a70dde94ae204d3b675c29cc09299e1fc8308ebf81897cd498d12e54",
  "./logic/uhren.mjs": "75badbad194b67a99f51ec34a26e48d2c49188b702dfcae1fbadea65104702bc",
  "./logic/vorausfuellen.mjs": "a6e0ff81ba0a6c9516ad86434a6355b1d0b23f97b7ac24aa2886af34a7b0914c",
  "./manifest.json": "0b2dff4e8f4b5293473b7071caafeede7486b73b2cb48cfd1c2be77a1635567d"
};

// Freigegebene Version (Zero 20.10.: „nur nach klicken das Update auch gezogen wird“): Der SW liefert aus dem Cache, den der
// Zeiger nennt, nicht automatisch aus dem neuesten — sonst käme eine neue Fassung beim nächsten Kaltstart ohne Klick.
// Der Zeiger liegt in einem eigenen Cache, der nicht mit CACHE_FAMILIE beginnt (der Cleanup räumt ihn nie).
const ZEIGER = CACHE_FAMILIE.slice(0, -2) + '-zeiger';   // stunde-zeiger
async function freigegeben() {
  const r = await (await caches.open(ZEIGER)).match('./freigegeben');
  const name = r ? await r.text() : null;
  return name && (await caches.has(name)) ? name : null;
}
async function setzeFrei(name) { await (await caches.open(ZEIGER)).put('./freigegeben', new Response(name)); }
async function raeumeAlte(behalte) {
  const keys = await caches.keys();
  await Promise.all(keys.filter((k) => k.startsWith(CACHE_FAMILIE) && !behalte.includes(k)).map((k) => caches.delete(k)));
}

async function sha256(buf) {
  const d = new Uint8Array(await crypto.subtle.digest('SHA-256', buf));
  return Array.from(d, (b) => b.toString(16).padStart(2, '0')).join('');
}
// Pages liefert die Bytes des Git-Blobs: Die pages_repo committen mit core.autocrlf=true, Text liegt dort mit LF, auch wenn
// app/ CRLF trägt (sw_summen.mjs hasht darum so). Ein Deploy ohne autocrlf lieferte CRLF: auch diese Form zählt, sonst
// sperrte ein anderer Deploy-Weg jedes Update. Text heißt wie bei Git: kein NUL, kein einzelnes CR.
function ohneCR(b) {
  if (b.subarray(0, 8000).includes(0)) return null;
  let crlf = 0;
  for (let i = 0; i < b.length; i++) if (b[i] === 13) { if (b[i + 1] === 10) crlf++; else return null; }
  if (!crlf) return null;
  const out = new Uint8Array(b.length - crlf);
  for (let i = 0, j = 0; i < b.length; i++) if (!(b[i] === 13 && b[i + 1] === 10)) out[j++] = b[i];
  return out;
}
async function passt(buf, soll) {
  if ((await sha256(buf)) === soll) return true;
  const lf = ohneCR(new Uint8Array(buf));
  return !!lf && (await sha256(lf)) === soll;
}
// Summen gelten nur, wenn sw_summen sie für genau diese Fassung geschrieben hat (Version gehoben und Lauf vergessen:
// alte Summen gleichen alten Bytes) und der Browser hashen kann. Sonst verhält sich der SW wie vor dem Differenz-Update.
// "#cache" ist die SHA-256 des CACHE_NAME, nicht der Name selbst: ein Heben der Version per Suchen und Ersetzen über alle
// Dateien träfe den Klartext mit und ließe alte Summen wieder gelten (gemessen 17.12., kladde_start_update.cjs U3).
async function summenGelten() {
  try { return !!(self.crypto && crypto.subtle) && SUMMEN['#cache'] === (await sha256(new TextEncoder().encode(CACHE_NAME))); }
  catch (e) { return false; }
}

// Eine Antwort aus einem Cache der eigenen Familie, deren Bytes genau die Summe dieser Fassung haben; sonst null.
// ignoreSearch: ein alter Cache kennt die Datei unter der alten Versions-Query. Jeder Fehler im Hash-Weg heißt nur: aus dem Netz holen.
async function ausVorrat(u, vorrat, gelten) {
  const soll = SUMMEN[u];
  if (!soll || !gelten) return null;
  for (const c of vorrat) {
    try {
      for (const r of await c.matchAll(u, { ignoreSearch: true })) {
        if (r.ok && (await passt(await r.clone().arrayBuffer(), soll))) return r;
      }
    } catch (e) { /* nächster Cache */ }
  }
  return null;
}
// Netz: nur eine 2xx-Antwort zählt (eine 404- oder Drosselseite käme sonst als Datei in den Cache), und mit Summe nur genau
// diese Bytes (Prüfer 17.12. B2: kurz nach dem Ausspielen kann das CDN noch die alte Datei liefern; dann scheitert dieser
// Versuch, der nächste holt neu). cache:'reload' — sonst kann index.html aus dem HTTP-Cache kommen (Pages ~10 min).
async function ausNetz(u, signal, gelten) {
  const r = await fetch(new Request(u, { cache: 'reload', signal }));
  if (!r.ok) throw new Error('Precache ' + u + ': HTTP ' + r.status);
  const buf = await r.clone().arrayBuffer();   // Körper ganz lesen wie addAll: ein abgebrochener Abruf scheitert hier, vor dem Schreiben
  let gleich = true;
  if (SUMMEN[u] && gelten) { try { gleich = await passt(buf, SUMMEN[u]); } catch (e) { gleich = true; } }
  if (!gleich) throw new Error('Precache ' + u + ': Bytes passen nicht zur Summe');
  return r;
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    // Vorrat: alle Caches der Familie, auch der eigene (B4: gleicher Name, neuer SW); jeder Eintrag zählt nur mit passender Summe
    const namen = (await caches.keys()).filter((k) => k.startsWith(CACHE_FAMILIE));
    const vorrat = await Promise.all(namen.map((k) => caches.open(k)));
    const gelten = await summenGelten();
    // fail-closed wie addAll: erst alle Antworten sammeln, dann schreiben; der erste Fehler bricht die übrigen Abrufe ab (B5)
    const stopp = new AbortController();
    let antworten;
    try {
      antworten = await Promise.all(ASSETS.map(async (u) => [u, (await ausVorrat(u, vorrat, gelten)) || (await ausNetz(u, stopp.signal, gelten))]));
    } catch (e) { stopp.abort(); throw e; }
    const cache = await caches.open(CACHE_NAME);
    try {
      await Promise.all(antworten.map(([u, r]) => cache.put(u, r)));
      // B1: „Aktualisieren“ in einer älteren Fassung kann diesen Cache mitten im Schreiben gelöscht haben. Dann nicht als fertig melden.
      if (!(await caches.has(CACHE_NAME)) || (await (await caches.open(CACHE_NAME)).keys()).length < ASSETS.length) throw new Error('Precache unvollständig');
    } catch (e) {
      if ((await freigegeben()) !== CACHE_NAME) await caches.delete(CACHE_NAME);   // kein halber Cache bleibt liegen
      throw e;
    }
    // Erster Besuch oder Fassung ohne Zeiger: diese Version ist sofort die freigegebene
    if (!(await freigegeben())) await setzeFrei(CACHE_NAME);
    await self.skipWaiting();
  })());
});

// „Aktualisieren“ (B1): nur freigeben, was vollständig da ist, und nur die bisher freigegebene Fassung räumen, nie eine, die
// gerade installiert. Weitere alte Caches räumt das nächste activate.
async function freigebenSicher(port) {
  const vorher = await freigegeben();
  if (!(await caches.has(CACHE_NAME))) { port.postMessage({ frei: vorher }); return; }
  await setzeFrei(CACHE_NAME);
  if (vorher && vorher !== CACHE_NAME) await caches.delete(vorher);
  port.postMessage({ frei: CACHE_NAME });
}

self.addEventListener('activate', (event) => {
  event.waitUntil(freigegeben().then((frei) => raeumeAlte([CACHE_NAME, frei])).then(() => self.clients.claim()));
});

// Seite fragt: läuft die neueste Fassung? · Klick auf „Aktualisieren“: neueste freigeben, alte räumen.
self.addEventListener('message', (event) => {
  const typ = event.data && event.data.typ, port = event.ports && event.ports[0];
  if (!port) return;
  if (typ === 'status') event.waitUntil(freigegeben().then((frei) => port.postMessage({ frei, neu: CACHE_NAME })));
  else if (typ === 'freigeben') event.waitUntil(freigebenSicher(port));
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  // Alles aus dem Speicher, auch die Seite (Zero 20.10.: „Ich will dass die App sich öffnet und nicht zuerst auf Updates …
  // prüft“). Bis 2.3.2 holte die Navigation zuerst das Netz, ohne Zeitgrenze: in einem WLAN, das verbunden ist, aber nicht
  // antwortet, öffnete die App nicht (Zeros Vorfall; gemessen 20.10.: nach 20 s nicht offen, WLAN aus: sofort).
  // Dateien mit genau dieser URL aus dem freigegebenen Cache (bis 2.0.0 ignoreSearch über alle Caches: alte Skripte nach Update).
  event.respondWith((async () => {
    const cache = await caches.open((await freigegeben()) || CACHE_NAME);
    const navi = event.request.mode === 'navigate';
    const treffer = navi
      ? (await cache.match(event.request, { ignoreSearch: true })) || (await cache.match('./index.html'))
      : await cache.match(event.request);
    if (treffer) return treffer;
    try { return await fetch(event.request); }
    catch { return navi ? ((await cache.match('./index.html')) || Response.error()) : Response.error(); }
  })());
});
