
// _common.js - shared helpers (JWT, cookies, JSON, storage)
const crypto = require("crypto");

function base64url(input){
  return Buffer.from(input).toString("base64").replace(/=/g,"").replace(/\+/g,"-").replace(/\//g,"_");
}
// Simple HS256 JWT
function signJWT(payload, expiresInSec=86400){
  const header = { alg: "HS256", typ: "JWT" };
  const now = Math.floor(Date.now()/1000);
  const exp = now + expiresInSec;
  const full = { ...payload, iat: now, exp };
  const p1 = base64url(JSON.stringify(header));
  const p2 = base64url(JSON.stringify(full));
  const data = `${p1}.${p2}`;
  const hmac = crypto.createHmac("sha256", process.env.SECRET_KEY || "dev-secret").update(data).digest("base64");
  const sig = hmac.replace(/=/g,"").replace(/\+/g,"-").replace(/\//g,"_");
  return `${data}.${sig}`;
}
function verifyJWT(token){
  try{
    const [p1,p2,sig] = token.split(".");
    const data = `${p1}.${p2}`;
    const hmac = crypto.createHmac("sha256", process.env.SECRET_KEY || "dev-secret").update(data).digest("base64");
    const expect = hmac.replace(/=/g,"").replace(/\+/g,"-").replace(/\//g,"_");
    if (expect !== sig) return null;
    const payload = JSON.parse(Buffer.from(p2.replace(/-/g,"+").replace(/_/g,"/"), "base64").toString());
    if (payload.exp && payload.exp < Math.floor(Date.now()/1000)) return null;
    return payload;
  }catch(e){ return null; }
}

function json(status, data, extraHeaders={}){
  return {
    statusCode: status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...extraHeaders },
    body: JSON.stringify(data)
  };
}

function parseBody(event){
  try { return JSON.parse(event.body || "{}"); } catch { return {}; }
}

function getCookie(event, name){
  const cookie = (event.headers.cookie || event.headers.Cookie || "");
  const m = cookie.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  return m ? decodeURIComponent(m[1]) : null;
}

function setCookie(name, value, { maxAge=86400, path="/", httpOnly=true, secure=true, sameSite="Lax" }={}){
  const parts = [`${name}=${encodeURIComponent(value)}`, `Max-Age=${maxAge}`, `Path=${path}`, `SameSite=${sameSite}`];
  if (httpOnly) parts.push("HttpOnly");
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

// Lightweight storage (Netlify Blobs if available; fallback to memory)
const memStores = {};
async function getStore(name){
  try {
    const mod = await import("@netlify/blobs");
    const store = mod.getStore({ name });
    return {
      async get(key){ const v = await store.get(key); return v ? JSON.parse(v) : null; },
      async set(key, value){ await store.set(key, JSON.stringify(value)); },
      async list(){ const res = await store.list(); return res.blobs.map(b => b.key); },
      async del(key){ await store.delete(key); },
    };
  } catch {
    if(!memStores[name]) memStores[name] = new Map();
    const s = memStores[name];
    return {
      async get(key){ return s.get(key) ?? null; },
      async set(key, value){ s.set(key, value); },
      async list(){ return Array.from(s.keys()); },
      async del(key){ s.delete(key); },
    };
  }
}

module.exports = {{ signJWT, verifyJWT, json, parseBody, getCookie, setCookie, getStore }};
