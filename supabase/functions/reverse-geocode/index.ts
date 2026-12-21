import { createClient } from "npm:@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const APP_ORIGIN = "https://onda-quente.onrender.com";
const ALLOWED_ORIGINS = new Set([APP_ORIGIN, "http://localhost:5173"]);

const publishableKeys = JSON.parse(Deno.env.get("SUPABASE_PUBLISHABLE_KEYS") ?? "{}");
const secretKeys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}");
const publishableKey =
  Deno.env.get("SUPABASE_PUBLISHABLE_KEY") ??
  Deno.env.get("SUPABASE_ANON_KEY") ??
  publishableKeys.default;
const secretKey =
  Deno.env.get("SUPABASE_SECRET_KEY") ??
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ??
  secretKeys.default;

const jsonHeaders = { "Content-Type": "application/json; charset=utf-8" };

function corsHeaders(origin: string | null) {
  const safeOrigin = origin && ALLOWED_ORIGINS.has(origin) ? origin : APP_ORIGIN;
  return {
    "Access-Control-Allow-Origin": safeOrigin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "authorization, apikey, x-client-info, content-type",
    "Vary": "Origin",
  };
}

function respond(body: Record<string, unknown>, status: number, origin: string | null, extraHeaders: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...jsonHeaders, ...corsHeaders(origin), ...extraHeaders },
  });
}

function normalizeAddress(result: Record<string, any>) {
  const parts = result.address ?? {};
  const street = parts.road ?? parts.pedestrian ?? parts.residential ?? parts.footway ?? parts.path ?? parts.cycleway ?? "";
  const streetLine = [street, parts.house_number].filter(Boolean).join(", ");
  const neighborhood = parts.suburb ?? parts.neighbourhood ?? parts.quarter ?? parts.city_district ?? parts.borough ?? "";
  const city = parts.city ?? parts.town ?? parts.village ?? parts.municipality ?? parts.hamlet ?? "";
  const stateCode = String(parts["ISO3166-2-lvl4"] ?? "").split("-").pop();
  const state = stateCode || parts.state || "";
  const cityLine = [city, state ? "- " + state : ""].filter(Boolean).join(" ");
  const postcode = parts.postcode ?? "";
  const country = parts.country ?? "";
  const values = [streetLine, neighborhood, cityLine, postcode, country]
    .map(value => String(value).trim())
    .filter(Boolean);
  const unique = values.filter((value, index) =>
    values.findIndex(other => other.toLocaleLowerCase("pt-BR") === value.toLocaleLowerCase("pt-BR")) === index
  );
  return unique.join(", ") || String(result.display_name ?? "").trim();
}

function delay(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders(origin) });
  if (req.method !== "POST") return respond({ error: "Método não permitido." }, 405, origin);
  if (origin && !ALLOWED_ORIGINS.has(origin)) return respond({ error: "Origem não autorizada." }, 403, origin);
  if (!publishableKey || !secretKey) return respond({ error: "Serviço de localização temporariamente indisponível." }, 500, origin);

  try {
    const authorization = req.headers.get("authorization") ?? "";
    const token = authorization.replace(/^Bearer\s+/i, "").trim();
    if (!token) return respond({ error: "Entre na sua conta para localizar o endereço." }, 401, origin);

    const userClient = createClient(SUPABASE_URL, publishableKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: userData, error: userError } = await userClient.auth.getUser(token);
    if (userError || !userData.user) return respond({ error: "Sua sessão expirou. Entre novamente." }, 401, origin);

    const body = await req.json();
    const lat = Number(body?.lat);
    const lng = Number(body?.lng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      return respond({ error: "Coordenadas inválidas." }, 400, origin);
    }

    const latKey = Math.round(lat * 100000);
    const lngKey = Math.round(lng * 100000);
    const admin = createClient(SUPABASE_URL, secretKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    async function readCache() {
      const { data, error } = await admin.from("geocode_cache")
        .select("address,address_details,fetched_at")
        .eq("lat_key", latKey).eq("lng_key", lngKey).maybeSingle();
      if (error) throw error;
      if (!data?.address) return null;
      return Date.now() - new Date(data.fetched_at).getTime() < 90 * 24 * 60 * 60 * 1000 ? data : null;
    }

    const cached = await readCache();
    if (cached) return respond({
      address: cached.address,
      details: cached.address_details,
      cached: true,
      attribution: "© OpenStreetMap contributors",
    }, 200, origin);

    // Shared database reservation keeps Nominatim requests at least 1.1s apart.
    const { data: reservedAt, error: reservationError } = await admin.rpc("reserve_geocode_slot");
    if (reservationError || !reservedAt) {
      console.error("Could not reserve geocoding slot:", reservationError?.message);
      return respond({ error: "Não foi possível consultar o endereço agora. Digite-o manualmente." }, 503, origin);
    }
    const waitMs = Math.max(0, new Date(reservedAt).getTime() - Date.now());
    if (waitMs > 8000) return respond(
      { error: "Muitas marcações estão sendo processadas. Aguarde um instante ou digite o endereço manualmente." },
      429, origin, { "Retry-After": String(Math.ceil(waitMs / 1000)) },
    );
    if (waitMs > 0) await delay(waitMs);

    const cachedAfterWait = await readCache();
    if (cachedAfterWait) return respond({
      address: cachedAfterWait.address,
      details: cachedAfterWait.address_details,
      cached: true,
      attribution: "© OpenStreetMap contributors",
    }, 200, origin);

    const url = new URL("https://nominatim.openstreetmap.org/reverse");
    url.search = new URLSearchParams({
      format: "jsonv2", addressdetails: "1", zoom: "18",
      lat: String(lat), lon: String(lng), "accept-language": "pt-BR",
    }).toString();

    const geocodeResponse = await fetch(url, {
      headers: {
        "Accept": "application/json",
        "Accept-Language": "pt-BR",
        "User-Agent": "OndaQuenteCRM/1.0 (https://onda-quente.onrender.com)",
      },
    });
    if (!geocodeResponse.ok) {
      console.error("Nominatim returned", geocodeResponse.status);
      return respond({
        error: "O mapa não conseguiu identificar esse endereço. Você pode preenchê-lo manualmente.",
      }, geocodeResponse.status === 429 ? 503 : 502, origin);
    }

    const result = await geocodeResponse.json();
    const address = normalizeAddress(result);
    if (!address) return respond({
      error: "Não encontramos um endereço próximo desse ponto. Preencha-o manualmente.",
    }, 404, origin);

    const relevantDetails = {
      road: result.address?.road ?? result.address?.pedestrian ?? null,
      house_number: result.address?.house_number ?? null,
      neighbourhood: result.address?.suburb ?? result.address?.neighbourhood ?? null,
      city: result.address?.city ?? result.address?.town ?? result.address?.municipality ?? null,
      state: result.address?.state ?? null,
      postcode: result.address?.postcode ?? null,
      country: result.address?.country ?? null,
    };
    const { error: cacheError } = await admin.from("geocode_cache").upsert({
      lat_key: latKey, lng_key: lngKey, address,
      address_details: relevantDetails, fetched_at: new Date().toISOString(),
    });
    if (cacheError) console.error("Could not cache reverse geocode result:", cacheError.message);

    return respond({
      address, details: relevantDetails, cached: false,
      attribution: "© OpenStreetMap contributors",
    }, 200, origin);
  } catch (error) {
    console.error("reverse-geocode failed:", error);
    return respond({
      error: "Não foi possível localizar o endereço automaticamente. Você pode preenchê-lo manualmente.",
    }, 500, origin);
  }
});
