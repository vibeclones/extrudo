// Extrudo's service worker (ADR-0037). Built into dist/sw.js by
// pwa/precache-plugin.ts, which fills in VERSION and the file lists.
//
// It precaches the whole app at install (the two WASM files included), so a
// repeat visit, offline or not, never waits for the network, and answers every
// request from that cache. Hashed files (assets/…) are fetched once and kept
// across versions; the few files with fixed names are fetched again at every
// install. An update installs and then waits (ADR-0054: the page shows "A new
// version is ready" and sends SKIP_WAITING when the person agrees, so it never
// swaps under an open design); on activation it keeps the previous version's
// files too, so a tab that is still running the old bundle finds its lazy
// chunks. The new version's index.html shows on the next navigation, even
// before this worker takes over: the page then tells it to take over without a
// word (platform/updates.ts, issue #273).
//
// OpenSCAD's WASM (ADR-0071 §4) is not precached: it is 11 MB few designs need.
// The first fetch of it goes to the network and is kept in a cache of its own,
// so every later `.scad` import works offline; an update keeps it while the
// build's hashed name is the same, and drops any other.

/* global self, caches */
const VERSION = '12b74249cace';
const HASHED = [
  "./assets/ConstraintGlyphs-CK1pp9IS.js",
  "./assets/DimensionLabels-B7X0tzuH.js",
  "./assets/SelectionOverlay-DesKdtJ3.js",
  "./assets/SheetWorkspace-EgNN1Is8.js",
  "./assets/SketchOverlay-BRFaQreB.js",
  "./assets/Viewport-Ba4x0Bfm.js",
  "./assets/__vite-browser-external-BDX-LGKj.js",
  "./assets/__vite-browser-external-C357VN76.js",
  "./assets/__vite-browser-external-CJu1QYDY.js",
  "./assets/__vite-browser-external-TtGlo6oh.js",
  "./assets/_virtual_release-history-Bco2VmgM.js",
  "./assets/_virtual_release-notes-iCIAVaYn.js",
  "./assets/allerta-stencil-regular-Bvk_IB_e.ttf",
  "./assets/archivo-narrow-bold-Cw5BxtHd.ttf",
  "./assets/archivo-narrow-regular-2vBcEu-9.ttf",
  "./assets/arimo-bold-CM1ttdQu.ttf",
  "./assets/arimo-regular-CnIb2T-Z.ttf",
  "./assets/b2-storage-box-C9X46_p4.extrudo",
  "./assets/b4-box-with-lid-BumlVO2-.extrudo",
  "./assets/b5-pcb-enclosure-NUM2VZbs.extrudo",
  "./assets/box-with-lid-CCj0kd3H.png",
  "./assets/browser-B7EPXZxP.js",
  "./assets/browser-BDMQeN0c.js",
  "./assets/browser-BfzkIAnf.js",
  "./assets/browser-CWSAB7Wr.js",
  "./assets/browser-DGy_uH-g.js",
  "./assets/browser-SSnVgqLV.js",
  "./assets/browser-r3uaaDQL.js",
  "./assets/browser-worker-CFopr6Z3.js",
  "./assets/build-D-94JK1J.js",
  "./assets/camera-BIDO7T4e.js",
  "./assets/compiler-runtime-QZYO18c0.js",
  "./assets/drawing-DSU_D3q_.js",
  "./assets/emscripten-module-NWak2PoB.wasm",
  "./assets/emscripten-module.browser-BNtHjbWS.js",
  "./assets/extrudo_occt_single-B_Ix4tTX.wasm",
  "./assets/extrudo_occt_single-CNaQwegy.js",
  "./assets/f3dCheck-DwLWZ729.js",
  "./assets/f3dImport-C0OLvg4n.js",
  "./assets/f3dWorker-CFh4td7h.js",
  "./assets/fcstdImport-D4FyqNrz.js",
  "./assets/fcstdWorker-B56dSze-.js",
  "./assets/ffi-DBVe9U3D.js",
  "./assets/fonts-DEbA83vW.js",
  "./assets/format-Hhl2ldMl.js",
  "./assets/frame-CUdjxC7p.js",
  "./assets/fredoka-semibold-BHgPcdW0.ttf",
  "./assets/geometry-B359JLGw.js",
  "./assets/index-D39oCgcZ.css",
  "./assets/index-NhwlmR9N.js",
  "./assets/inference-CYhFylKL.js",
  "./assets/instrument-sans-latin-400-normal-DRC__1Mx.woff2",
  "./assets/instrument-sans-latin-500-normal-Dk9ku72i.woff2",
  "./assets/instrument-sans-latin-600-normal-B7fBEWYG.woff2",
  "./assets/instrument-sans-latin-ext-400-normal-Q_nF8v4l.woff2",
  "./assets/instrument-sans-latin-ext-500-normal-CTEe1bJa.woff2",
  "./assets/instrument-sans-latin-ext-600-normal-BsaQcF38.woff2",
  "./assets/inter-bold-B3C12c2Y.ttf",
  "./assets/inter-regular-C2t5dCaG.ttf",
  "./assets/jetbrains-mono-cyrillic-400-normal-BEIGL1Tu.woff2",
  "./assets/jetbrains-mono-cyrillic-500-normal-DmUKJPL_.woff2",
  "./assets/jetbrains-mono-greek-400-normal-C190GLew.woff2",
  "./assets/jetbrains-mono-greek-500-normal-JpySY46c.woff2",
  "./assets/jetbrains-mono-latin-400-normal-V6pRDFza.woff2",
  "./assets/jetbrains-mono-latin-500-normal-BWZEU5yA.woff2",
  "./assets/jetbrains-mono-latin-ext-400-normal-Bc8Ftmh3.woff2",
  "./assets/jetbrains-mono-latin-ext-500-normal-Cut-4mMH.woff2",
  "./assets/jetbrains-mono-regular-B_rd5E3W.ttf",
  "./assets/jsx-runtime-LKYXHABd.js",
  "./assets/kernelWorker-CkdNWRat.js",
  "./assets/manifold-BE4c7gO-.wasm",
  "./assets/manifold-CLBn-sQQ.js",
  "./assets/module-6F3E5H7Y-DQbYj-BG.js",
  "./assets/navigation-CiQoSlJw.js",
  "./assets/noto-serif-regular-D7tLHo0h.ttf",
  "./assets/openscad-BXV8doDw.js",
  "./assets/pcb-enclosure-BfsYvgn_.png",
  "./assets/pick-DK8sABQj.js",
  "./assets/planegcs-Me-TLacO.wasm",
  "./assets/plugin-file-BSImEVio.js",
  "./assets/preload-helper-CRzLMJPS.js",
  "./assets/profiles-C0m7zolV.js",
  "./assets/profiles-DTF7Ts14.js",
  "./assets/react-BZk3575t.js",
  "./assets/react-DyUkWBJi.js",
  "./assets/regionsWorker-BVreNqcE.js",
  "./assets/renderMeter-DDpG4fl4.js",
  "./assets/rolldown-runtime-WkwZ5CU-.js",
  "./assets/rolldown-runtime-XKyaHtl9.js",
  "./assets/scriptEditor-13y6m4Eo.js",
  "./assets/selection-BdjdVyBG.js",
  "./assets/sheetParts-CCYqfT2v.js",
  "./assets/sofia-sans-extra-condensed-bold-B9BqeSyf.ttf",
  "./assets/src-BJFQyvQ_.js",
  "./assets/src-BZJMnuxd.js",
  "./assets/src-BjE_ZFOG.js",
  "./assets/src-CPbjVlJT.js",
  "./assets/src-DAdwl0hP.js",
  "./assets/standardViews-CaXbAUVd.js",
  "./assets/storage-box-DbjcX-Em.png",
  "./assets/text-CA1RoY_5.js",
  "./assets/text-CC6SIfRZ.js",
  "./assets/text-rXTv3ag2.js",
  "./assets/text-w-HwFDDg.js",
  "./assets/text-xj34EBoE.js",
  "./assets/textDraft-BATsqaBX.js",
  "./assets/viewLines-DJOaFldG.js",
  "./assets/viewRunner-DUj5iSXF.js",
  "./assets/views-B_lvuuza.js",
  "./assets/wall-bracket-CQVaKzJ-.png",
  "./assets/worker-C4EcMBK3.js",
  "./assets/zoom-in-BqfyVQhd.js"
];
const FIXED = [
  "./favicon.svg",
  "./icon-192.png",
  "./icon-512.png",
  "./index.html",
  "./manifest.webmanifest"
];
// Files cached on first use instead of at install: this build's OpenSCAD WASM.
const RUNTIME = ["./assets/openscad-BrZABtxO.wasm"];

const CACHE = 'extrudo-precache';
const RUNTIME_CACHE = 'extrudo-openscad';
const IS_RUNTIME = /\/assets\/openscad-[^/]+\.wasm$/;
const INDEX = './index.html';
// The URLs the previous version precached: this version keeps them one more round.
const PREVIOUS = './.previous-precache';

const url = (path) => new URL(path, self.location.href).href;

// A host may answer a path through a redirect: Cloudflare Pages sends
// `/index.html` to `/` with a 308. The response fetch() returns then says
// `redirected`, and a browser refuses such a response for a navigation
// (ERR_FAILED on every visit after the first). Store and serve a plain copy.
const plain = async (response) =>
  response.redirected
    ? new Response(await response.blob(), {
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
      })
    : response;

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      const have = new Set((await cache.keys()).map((request) => request.url));
      // 'reload' skips the HTTP cache: precached files must be this build's.
      const add = async (path) => {
        const response = await fetch(new Request(url(path), { cache: 'reload' }));
        if (!response.ok) throw new Error(`${path}: ${response.status}`);
        await cache.put(url(path), await plain(response));
      };
      await Promise.all([
        ...HASHED.filter((path) => !have.has(url(path))).map(add),
        ...FIXED.map(add),
      ]);
      // No skipWaiting() here: a first install activates by itself (nothing to wait
      // for), an update waits for the page's SKIP_WAITING message.
    })(),
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      const previous = await cache
        .match(url(PREVIOUS))
        .then((response) => (response ? response.json() : []))
        .catch(() => []);
      const current = [...HASHED, ...FIXED].map(url);
      const keep = new Set([...current, ...previous, url(PREVIOUS)]);
      for (const request of await cache.keys()) {
        if (!keep.has(request.url)) await cache.delete(request);
      }
      await cache.put(
        url(PREVIOUS),
        new Response(JSON.stringify(current), { headers: { 'x-extrudo-version': VERSION } }),
      );
      // The runtime cache keeps only what this build would fetch.
      const runtime = await caches.open(RUNTIME_CACHE);
      const wanted = new Set(RUNTIME.map(url));
      for (const request of await runtime.keys()) {
        if (!wanted.has(request.url)) await runtime.delete(request);
      }
      // Caches of other names (an earlier scheme) are never ours to keep.
      for (const name of await caches.keys()) {
        if (name !== CACHE && name !== RUNTIME_CACHE) await caches.delete(name);
      }
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const target = new URL(request.url);
  if (target.origin !== self.location.origin) return;
  // The tools' demo clips (P3-12) aren't precached and are range-requested by
  // <video>: the browser fetches them itself.
  if (/\/demos\/[^/]+$/.test(target.pathname)) return;
  // OpenSCAD's WASM: from its own cache, else fetched once and kept (ADR-0071 §4).
  if (IS_RUNTIME.test(target.pathname)) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(RUNTIME_CACHE);
        const hit = await cache.match(request.url, { ignoreVary: true });
        if (hit) return hit;
        const response = await fetch(request);
        if (response.ok && !response.redirected) await cache.put(request.url, response.clone());
        return response;
      })(),
    );
    return;
  }
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      // Every navigation is the one page: routes are hash routes.
      // ignoreVary: a host's `Vary: Origin` would otherwise miss module scripts,
      // whose requests carry an Origin header the precache's requests lack.
      const hit = await cache.match(request.mode === 'navigate' ? url(INDEX) : request.url, {
        ignoreVary: true,
      });
      return hit ? plain(hit) : fetch(request);
    })(),
  );
});
