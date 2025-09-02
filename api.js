
// api.js
const jsonHeaders = { "Content-Type": "application/json" };
const ok = (r) => { if(!r.ok) throw new Error("API Error: " + r.status); return r.json(); };

export const API = {
  // auth
  login: (password) => fetch("/api/login", { method: "POST", headers: jsonHeaders, body: JSON.stringify({ password }) }).then(ok),
  logout: () => fetch("/api/logout", { method: "POST" }).then(ok),
  session: () => fetch("/api/session").then(ok),

  // settings
  getSettings: () => fetch("/api/settings").then(ok),
  updateSettings: (data) => fetch("/api/settings", { method: "POST", headers: jsonHeaders, body: JSON.stringify(data) }).then(ok),

  // products
  listProducts: () => fetch("/api/products").then(ok),
  createProduct: (p) => fetch("/api/products", { method: "POST", headers: jsonHeaders, body: JSON.stringify(p) }).then(ok),
  updateProduct: (p) => fetch("/api/products", { method: "PUT", headers: jsonHeaders, body: JSON.stringify(p) }).then(ok),
  deleteProduct: (id) => fetch(`/api/products?id=${encodeURIComponent(id)}`, { method: "DELETE" }).then(ok),

  // chats
  listChats: () => fetch("/api/chats").then(ok), // admin only
  sendChat: (payload) => fetch("/api/chats", { method: "POST", headers: jsonHeaders, body: JSON.stringify(payload) }).then(ok),
  adminReply: (threadId, text) => fetch(`/api/chats?action=reply`, { method: "POST", headers: jsonHeaders, body: JSON.stringify({ threadId, text }) }).then(ok),
};
