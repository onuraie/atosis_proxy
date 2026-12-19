/**
 * ATOSİS v2 — Aydın Aykart / ASİS Canlı Otobüs Takibi Vercel Serverless Köprüsü
 * Sıfır harici bağımlılık (saf Node.js https + crypto).
 *
 * Uç Noktalar:
 *   /health?test=1
 *   /routes
 *   /vehicles?hat=efeler
 *   /vehicles?hat=all
 *   /vehicles?hat=101
 *   /route?hat=101
 *   /route-detail?hat=101
 *   /stop?id=4004
 */

import https from "node:https";
import { createCipheriv, randomBytes, randomInt } from "node:crypto";

const ASIS_BASE = "https://webservice.akillibiletim.com/AbysCoreApiv2/";
const PUBLIC_ID = "aLfwzM8ENjcPf2l8NEDXvqalOpZNQnCe8DI8iH6NGQ+GXDo/xGKSNxRHnt6nmS7ugXY075vfveJgR6ekDkOwdHOWO0+GEyn+JTyny3eVpF0=";
const AES_KEY = Buffer.from("604f3083955048476474545379365764", "hex");
const AES_IV = Buffer.from("e1a1e2a3e5a81321345589e1a1e2a3e5", "hex");

const ROUTES = [
  {"code":"101","rc":"1504","orig":"MİMAR SİNAN - UMURLU","name":"101 MİMAR SİNAN MAHALLESİ-ASTİM-UMURLU"},
  {"code":"102","rc":"1505","orig":"MİMAR SİNAN - YENİ OTOGAR","name":"102 MİMAR SİNAN MAHALLESİ-OTOGAR"},
  {"code":"103","rc":"1512","orig":"VETERİNERLİK FAK. - ADÜ","name":"103 ADÜ-VETERİNER FAKÜLTESİ-KUYULU"},
  {"code":"104","rc":"1503","orig":"MİMAR SİNAN - ADÜ","name":"104 ADÜ-MİMAR SİNAN MAHALLESİ"},
  {"code":"105","rc":"1500","orig":"KADIKÖY-TOKİ-MİMAR SİNAN","name":"105 OVAEYMİR-MİMAR SİNAN MAHALLESİ"},
  {"code":"106","rc":"1499","orig":"KADIKÖY-TOKİ-ADÜ","name":"106 ADÜ-TOKİ-KADIKÖY"},
  {"code":"107","rc":"1511","orig":"TEPECİK - ADÜ","name":"107 ADÜ-ÇEŞTEPE-TEPECİK"},
  {"code":"108","rc":"1479","orig":"ADÜ-KENT MEYDANI","name":"108-ADÜ-KENT MEYDANI"},
  {"code":"109","rc":"1472","orig":"109","name":"109-Yeni Şehir Hastanesi – Kuzey Karayolu – Ilıcabaşı Hattı"},
  {"code":"110","rc":"1473","orig":"110","name":"110-Yeni Şehir Hastanesi - Güney Çevreyolu – ASTİM Hattı"},
  {"code":"111","rc":"1474","orig":"111","name":"111-Yeni Şehir Hastanesi Ring Hattı"},
  {"code":"112","rc":"1475","orig":"112","name":"112-DEVLET HASTANESİ - YENİ ŞEHİR HASTANESİ"},
  {"code":"212","rc":"1498","orig":"İSABEYLİ-SÜMER","name":"212 İSABEYLİ-SÜMER"},
  {"code":"213","rc":"1497","orig":"İSABEYLİ-NAZİLLİ DEV.HASTANESİ","name":"213 İSABEYLİ-NAZİLLİ DEVLET HASTANESİ-SÜMER"},
  {"code":"214","rc":"1495","orig":"BUHARKENT-PAMUKÖREN-KUYUCAK-NA","name":"214 NAZİLLİ-KUYUCAK-BUHARKENT"},
  {"code":"215","rc":"1501","orig":"KARACASU-KUYUCAK-NAZİLLİ   ","name":"215 NAZİLLİ-KUYUCAK-KARACASU"},
  {"code":"216","rc":"1481","orig":"AMASYA-BOZDOĞAN-NAZİLLİ","name":"216 NAZİLLİ-BOZDOĞAN"},
  {"code":"220","rc":"1506","orig":"NAZİLLİ-KUYUCAK","name":"220 NAZİLLİ-KUYUCAK"},
  {"code":"254","rc":"1480","orig":"AKBÜK-YALIKÖY","name":"254 AKBÜK-YALIKÖY"},
  {"code":"271","rc":"1510","orig":"SÖKE-GÜZELÇAMLI","name":"271 SÖKE-DAVUTLAR-GÜZELÇAMLI"},
  {"code":"272","rc":"1502","orig":"KUŞADASI - GÜZELÇAMLI","name":"272 KUŞADASI-DAVUTLAR-GÜZELÇAMLI"},
  {"code":"273","rc":"1508","orig":"SÖKE - DİDİM","name":"273 SÖKE-BALAT-DİDİM"},
  {"code":"275","rc":"1509","orig":"SÖKE-AKBÜK","name":"275 SÖKE-AKBÜK"},
  {"code":"301","rc":"1494","orig":"AYDIN-YENİ PAZAR","name":"301 ADÜ-KÖŞK-YENİPAZAR"},
  {"code":"302","rc":"1489","orig":"AYDIN - NAZİLLİ","name":"302 ADÜ-NAZİLLİ"},
  {"code":"401","rc":"1485","orig":"AYDIN - İNCİRLİOVA","name":"401 ADÜ-İNCİRLİOVA"},
  {"code":"402","rc":"1490","orig":"AYDIN - ORTAKLAR","name":"402 ADÜ-GERMENCİK-ORTAKLAR"},
  {"code":"403","rc":"1488","orig":"AYDIN - KUŞADASI","name":"403 ADÜ-KUŞADASI"},
  {"code":"404","rc":"1491","orig":"AYDIN - SÖKE","name":"404 ADÜ-SÖKE"},
  {"code":"405","rc":"1492","orig":"AYDIN-DİDİM","name":"405 ADÜ-DİDİM"},
  {"code":"501","rc":"1487","orig":"AYDIN - KOÇARLI","name":"501 ADÜ-ÇAKIRBEYLİ-KOÇARLI"},
  {"code":"504","rc":"1484","orig":"AYDIN - ÇİNE","name":"504 ADÜ-ÇİNE"},
  {"code":"505","rc":"1486","orig":"AYDIN - KARPUZLU-TEKELER    ","name":"505 ADÜ-KARPUZLU-TEKELER"},
  {"code":"601","rc":"1507","orig":"SÖKE - AYDIN","name":"601 İNCİRLİOVA-KOÇARLI-BAĞARASI-SÖKE"},
  {"code":"602","rc":"1493","orig":"AYDIN-HAMZABALİ-NAZİLLİ","name":"602 FORUM AYDIN-YENİ OTOGAR-DALAMA-YENİPAZAR-ALAMUT-NAZİLLİ"},
  {"code":"603","rc":"1476","orig":"ACARLAR-OSMANBÜKÜ-ADÜ","name":"603 ADÜ-ACARLAR-OSMANBÜKÜ"},
  {"code":"605","rc":"1477","orig":"ADÜ-İMAMKÖY-SERÇEKÖY-KOCAGÜR","name":"605 ADÜ-KOCAGÜR-İMAMKÖY-SERÇEKÖY"},
  {"code":"606","rc":"1478","orig":"ADÜ-KARDEŞKÖY-KIZILCAKÖY","name":"606 ADÜ-KARDEŞKÖY-KIZILCAKÖY-DEREAĞZI"},
  {"code":"607","rc":"1496","orig":"HIDIRBEYLİ-AYDIN","name":"607 ADÜ-GERMENCİK-HIDIRBEYLİ"}
];

const EFELER_CODES = ["101","102","103","104","105","106","107","108","109","110","111","112"];

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Content-Type": "application/json; charset=utf-8"
};

let cachedToken = "";
let tokenExpiresAt = 0;

function normKey(s) {
  return String(s || "")
    .toLocaleUpperCase("tr-TR")
    .replace(/İ/g, "I")
    .replace(/[^A-Z0-9]/g, "");
}

function findRoute(input) {
  const raw = String(input || "").trim();
  if (!raw) return null;
  const exact = ROUTES.find(r => r.code === raw || r.rc === raw || r.orig === raw || r.orig.trim() === raw);
  if (exact) return exact;
  const q = normKey(raw);
  return ROUTES.find(r => normKey(r.code) === q || normKey(r.orig) === q || normKey(r.name) === q) || null;
}

function parseGeomLines(geomRaw) {
  const lines = [];
  try {
    const parsed = typeof geomRaw === "string" ? JSON.parse(geomRaw) : geomRaw;
    const geom = parsed?.geometry || parsed;
    if (!geom || !geom.coordinates) return lines;
    const rawParts = geom.type === "LineString" ? [geom.coordinates] : geom.coordinates;
    for (const part of rawParts) {
      if (!Array.isArray(part)) continue;
      const pts = [];
      for (const p of part) {
        const lon = Number(p[0]);
        const lat = Number(p[1]);
        if (lat >= 35 && lat <= 43 && lon >= 25 && lon <= 45) {
          pts.push([lat, lon]);
        }
      }
      if (pts.length > 1) lines.push(pts);
    }
  } catch (_) {}
  return lines;
}

function aesEncrypt(text) {
  const raw = Buffer.from(text, "utf8");
  const targetLen = Math.max(16, Math.ceil(raw.length / 16) * 16);
  const padded = Buffer.alloc(targetLen);
  raw.copy(padded);
  const cipher = createCipheriv("aes-128-cbc", AES_KEY, AES_IV);
  cipher.setAutoPadding(false);
  return Buffer.concat([cipher.update(padded), cipher.final()]).toString("hex");
}

function generateAuthKey() {
  const d = new Date(Date.now() + 10800000);
  const v = [
    0,
    2080 - d.getUTCFullYear(),
    80 - (d.getUTCMonth() + 1),
    80 - d.getUTCDate(),
    80 - d.getUTCHours(),
    80 - d.getUTCMinutes(),
    80 - d.getUTCSeconds(),
    60
  ];
  const order = [1, 2, 3, 4, 5, 6, 7];
  for (let i = 6; i > 0; i--) {
    const j = randomInt(i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  const time = order.map(i => v[i].toString(16)).join("");
  const indices = order.map(i => (i + 20).toString(16)).join("");
  let checksum = 2080 - order.reduce((a, i) => a + v[i] + i + 20, 0);
  const rand = randomBytes(16).toString("hex");
  checksum += [...rand].reduce((a, c) => a + parseInt(c, 16), 0);
  const power = String(500000 - 8 ** randomInt(2, 7));
  return [time, indices, power, aesEncrypt(time), checksum.toString(16), aesEncrypt(rand)].join("X").toUpperCase();
}

function buildAsisHeaders(extra = {}) {
  return {
    "User-Agent": "TransitTR/1.4.0",
    "Accept": "application/json",
    "Accept-Encoding": "identity",
    "publicAPIKey": PUBLIC_ID,
    "X-AuthKey": generateAuthKey(),
    "packagename": "com.asis.akillibilet",
    "deviceid": "transit-tr-anonymous",
    "version": "43256",
    "versionname": "4.0.43.256",
    "buildvariant": "release",
    "operatingsystem": "Android",
    "osapiversion": "23",
    "language": "tr",
    ...extra
  };
}

function httpsJson(urlStr, { method = "GET", headers = {}, body = null } = {}) {
  return new Promise((resolve, reject) => {
    const reqHeaders = { ...headers };
    let bodyBuf = null;
    if (body !== null) {
      bodyBuf = Buffer.from(body, "utf8");
      reqHeaders["Content-Length"] = bodyBuf.length;
    }

    const req = https.request(urlStr, { method, headers: reqHeaders, timeout: 8000 }, res => {
      let data = "";
      res.on("data", chunk => { data += chunk; });
      res.on("end", () => resolve({ status: res.statusCode || 0, text: data }));
    });
    req.on("timeout", () => { req.destroy(new Error("ASIS bağlantı zaman aşımı")); });
    req.on("error", reject);
    if (bodyBuf) req.write(bodyBuf);
    req.end();
  });
}

async function getAccessToken(forceRefresh = false) {
  if (!forceRefresh && cachedToken && Date.now() < tokenExpiresAt) {
    return cachedToken;
  }

  const res = await httpsJson(`${ASIS_BASE}token`, {
    method: "POST",
    headers: buildAsisHeaders({ "Content-Type": "application/x-www-form-urlencoded" }),
    body: "grant_type=client_credentials&Language=tr&CityCode=9"
  });

  if (res.status < 200 || res.status >= 300) {
    throw new Error(`ASIS token hatası (HTTP ${res.status}): ${res.text.slice(0, 180)}`);
  }

  const data = JSON.parse(res.text);
  if (!data.access_token) {
    throw new Error("ASIS token yanıtında access_token yok");
  }

  cachedToken = data.access_token;
  tokenExpiresAt = Date.now() + 15 * 60 * 1000;
  return cachedToken;
}

async function asisRequest(path, bodyObj = null) {
  for (let attempt = 0; attempt < 2; attempt++) {
    const token = await getAccessToken(attempt === 1);
    const res = await httpsJson(`${ASIS_BASE}${path}`, {
      method: bodyObj !== null ? "POST" : "GET",
      headers: buildAsisHeaders({
        "Authorization": `Bearer ${token}`,
        ...(bodyObj !== null ? { "Content-Type": "application/json" } : {})
      }),
      body: bodyObj !== null ? JSON.stringify(bodyObj) : null
    });

    if (res.status === 401 && attempt === 0) {
      cachedToken = "";
      tokenExpiresAt = 0;
      continue;
    }

    if (res.status < 200 || res.status >= 300) {
      throw new Error(`ASIS ${path} HTTP ${res.status}: ${res.text.slice(0, 180)}`);
    }

    return JSON.parse(res.text);
  }
  throw new Error("ASIS erişimi yenilenemedi");
}

function mapVehicles(resultArray, routeObj) {
  if (!Array.isArray(resultArray)) return [];
  const out = [];
  for (const r of resultArray) {
    const lat = Number(String(r.enlem ?? r.lat ?? r.Latitude ?? "").replace(",", "."));
    const lng = Number(String(r.boylam ?? r.lng ?? r.Longitude ?? "").replace(",", "."));
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || (lat === 0 && lng === 0)) continue;

    const plaka = String(r.plaka ?? r.Plaka ?? r.plate ?? "").trim();
    const hat = routeObj ? routeObj.code : String(r.Hatkodu ?? r.hatkodu ?? "-").trim();
    const hatAdi = routeObj ? routeObj.name : String(r.Hatkodu ?? "").trim();
    const editDate = String(r.editDate ?? r.EditDate ?? "").trim();
    const hizRaw = r.hiz ?? r.Hiz ?? r.speed ?? r.Speed;
    const hiz = hizRaw !== undefined && hizRaw !== null && hizRaw !== "" ? Math.round(Number(hizRaw)) : null;

    out.push({ plaka, hat, hatAdi, lat, lng, hiz, editDate });
  }
  return out;
}

async function fetchRouteVehicles(routeObj) {
  const data = await asisRequest("RealTimeData", { RouteCode: routeObj.orig });
  const rows = Array.isArray(data?.Result) ? data.Result : [];
  return { rows, vehicles: mapVehicles(rows, routeObj) };
}

function sendJson(res, obj, status = 200, sMaxAge = 0) {
  for (const [k, v] of Object.entries(CORS_HEADERS)) {
    res.setHeader(k, v);
  }
  if (sMaxAge > 0) {
    res.setHeader("Cache-Control", `public, s-maxage=${sMaxAge}, stale-while-revalidate=${sMaxAge * 2}`);
  } else {
    res.setHeader("Cache-Control", "no-store");
  }
  res.statusCode = status;
  res.end(JSON.stringify(obj));
}

export default async function handler(req, res) {
  if (req.method === "OPTIONS") {
    for (const [k, v] of Object.entries(CORS_HEADERS)) {
      res.setHeader(k, v);
    }
    res.statusCode = 204;
    res.end();
    return;
  }

  const url = new URL(req.url || "/", `https://${req.headers.host || "localhost"}`);
  const pathname = url.searchParams.get("__path") || url.pathname.replace(/^\/api\/index/, "") || "/";

  if (pathname === "/health") {
    if (url.searchParams.get("test") === "1") {
      try {
        const tok = await getAccessToken(true);
        return sendJson(res, {
          ok: true,
          service: "atosis-asis-vercel-proxy",
          version: "2.1",
          routeCount: ROUTES.length,
          tokenOk: Boolean(tok),
          cityCode: 9
        });
      } catch (err) {
        return sendJson(res, {
          ok: false,
          service: "atosis-asis-vercel-proxy",
          tokenOk: false,
          error: String(err.message || err)
        }, 502);
      }
    }
    return sendJson(res, {
      ok: true,
      service: "atosis-asis-vercel-proxy",
      version: "2.1",
      routeCount: ROUTES.length
    });
  }

  if (pathname === "/routes") {
    return sendJson(res, {
      ok: true,
      count: ROUTES.length,
      routes: ROUTES.map(r => ({ code: r.code, name: r.name }))
    }, 200, 3600);
  }

  if (pathname === "/vehicles") {
    const debugMode = url.searchParams.get("debug") === "1";
    const rawHat = (url.searchParams.get("hat") || "efeler").trim();
    const lower = rawHat.toLowerCase();

    let targetRoutes = [];
    if (lower === "all" || lower === "tumu") {
      targetRoutes = ROUTES;
    } else if (lower === "efeler" || lower === "") {
      targetRoutes = ROUTES.filter(r => EFELER_CODES.includes(r.code));
    } else {
      const tokens = rawHat.split(",").map(s => s.trim()).filter(Boolean).slice(0, 15);
      for (const t of tokens) {
        const found = findRoute(t);
        targetRoutes.push(found || { code: t, rc: "", orig: t, name: t });
      }
    }

    try {
      await getAccessToken(false);
      const results = await Promise.allSettled(targetRoutes.map(r => fetchRouteVehicles(r)));
      const allVehicles = [];
      let rawSample = null;
      let failedCount = 0;

      for (const r of results) {
        if (r.status === "fulfilled") {
          allVehicles.push(...r.value.vehicles);
          if (debugMode && !rawSample && r.value.rows.length > 0) {
            rawSample = r.value.rows[0];
          }
        } else {
          failedCount += 1;
        }
      }

      const seen = new Map();
      for (const v of allVehicles) {
        const key = (v.plaka || `${v.hat}-${v.lat}-${v.lng}`).toUpperCase();
        if (!seen.has(key)) seen.set(key, v);
      }
      const vehicles = Array.from(seen.values());

      const payload = {
        ok: true,
        source: "Aydın Aykart / ASİS (Vercel)",
        queried: targetRoutes.map(r => r.code),
        failedCount,
        count: vehicles.length,
        vehicles,
        ...(debugMode ? { rawSample, origCodes: targetRoutes.map(r => r.orig) } : {})
      };

      const ttl = debugMode ? 0 : (lower === "all" ? 15 : 10);
      return sendJson(res, payload, 200, ttl);
    } catch (err) {
      return sendJson(res, { ok: false, error: String(err.message || err) }, 502);
    }
  }

  if (pathname === "/route") {
    const rawHat = (url.searchParams.get("hat") || "").trim();
    const routeObj = findRoute(rawHat);
    if (!routeObj || !routeObj.rc) {
      return sendJson(res, { ok: false, error: "Geçerli bir Aydın hat kodu bulunamadı" }, 404);
    }

    try {
      const data = await asisRequest(`Avl/Get/RouteByRouteId?RouteIds=${encodeURIComponent(routeObj.rc)}`, null);
      const routeList = data?.Result?.Route;
      if (!Array.isArray(routeList) || routeList.length === 0) {
        return sendJson(res, { ok: false, error: "Güzergâh verisi bulunamadı" }, 404);
      }
      const variants = routeList[0]?.RouteVariants || [];
      if (variants.length === 0) {
        return sendJson(res, { ok: false, error: "Güzergâh yönü bulunamadı" }, 404);
      }

      const v = variants[0];
      const lines = parseGeomLines(v.Geom);

      return sendJson(res, {
        ok: true,
        code: routeObj.code,
        name: routeObj.name,
        title: v.Title || "",
        lines
      }, 200, 21600);
    } catch (err) {
      return sendJson(res, { ok: false, error: String(err.message || err) }, 502);
    }
  }

  if (pathname === "/route-detail") {
    const rawHat = (url.searchParams.get("hat") || "").trim();
    const routeObj = findRoute(rawHat);
    if (!routeObj || !routeObj.rc) {
      return sendJson(res, { ok: false, error: "Geçerli bir Aydın hat kodu bulunamadı" }, 404);
    }

    try {
      const data = await asisRequest(`Avl/Get/RouteByRouteId?RouteIds=${encodeURIComponent(routeObj.rc)}`, null);
      const routeList = data?.Result?.Route;
      if (!Array.isArray(routeList) || routeList.length === 0) {
        return sendJson(res, { ok: false, error: "Güzergâh verisi bulunamadı" }, 404);
      }
      const rawVariants = (routeList[0]?.RouteVariants || []).slice(0, 2);
      if (rawVariants.length === 0) {
        return sendJson(res, { ok: false, error: "Güzergâh yönü bulunamadı" }, 404);
      }

      const variants = await Promise.all(
        rawVariants.map(async (v, idx) => {
          const lines = parseGeomLines(v.Geom);
          let stops = [];
          try {
            const stRes = await asisRequest(
              `Avl/Get/RouteVariantStations?RouteVariantId=${encodeURIComponent(v.Id)}`,
              null
            );
            const groups = stRes?.Result?.routeVariantStops || [];
            const rawStops = groups[0]?.station || [];
            stops = rawStops
              .map(p => ({
                id: String(p.Id ?? ""),
                name: String(p.Title || p.StopTitle || "Durak").trim(),
                lat: Number(p.Latitude),
                lng: Number(p.Longitude)
              }))
              .filter(s => Number.isFinite(s.lat) && Number.isFinite(s.lng));
          } catch (_) {}

          return {
            id: v.Id,
            direction: v.DirectionTypeTitle || (idx === 0 ? "Gidiş" : "Dönüş"),
            title: v.Title || routeObj.name,
            duration: v.Duration || 0,
            lines,
            stops
          };
        })
      );

      return sendJson(res, {
        ok: true,
        code: routeObj.code,
        hat: routeObj.code,
        name: routeObj.name,
        variants
      }, 200, 1800);
    } catch (err) {
      return sendJson(res, { ok: false, error: String(err.message || err) }, 502);
    }
  }

  if (pathname === "/stop") {
    const stopId = Number(url.searchParams.get("id"));
    if (!Number.isInteger(stopId) || stopId <= 0) {
      return sendJson(res, { ok: false, error: "Geçerli bir ?id= durak numarası girin" }, 400);
    }
    try {
      let rows = [];
      try {
        const r1 = await asisRequest(`Avl/Get/StationApproachingVehicles?StationId=${stopId}`, null);
        rows = r1?.Result?.Route || [];
      } catch (_) {}

      if (!Array.isArray(rows) || rows.length === 0) {
        const r2 = await asisRequest("StationRemainingTime", { stopId });
        rows = Array.isArray(r2?.Result) ? r2.Result : [];
      }

      const arrivals = rows.map(item => {
        const matched = findRoute(item.BusLineCode || item.BusLineShortName || "");
        return {
          line: matched ? matched.code : (item.BusLineShortName || item.BusLineCode || "-"),
          minutes: item.RemainingTimeCurr ?? null,
          plate: item.BusPlate || ""
        };
      });

      return sendJson(res, {
        ok: true,
        stopId,
        arrivals,
        result: rows
      }, 200, 15);
    } catch (err) {
      return sendJson(res, { ok: false, error: String(err.message || err) }, 502);
    }
  }

  return sendJson(res, {
    service: "ATOSİS v2 — Aydın Aykart / ASİS Vercel Köprüsü",
    version: "2.1",
    routes: [
      "/health?test=1",
      "/routes",
      "/vehicles?hat=efeler",
      "/vehicles?hat=all",
      "/vehicles?hat=101",
      "/route?hat=101",
      "/route-detail?hat=101",
      "/stop?id=4004"
    ]
  });
}
