
// utils.js
export const qs = (sel, el=document) => el.querySelector(sel);
export const qsa = (sel, el=document) => [...el.querySelectorAll(sel)];
export const fmtBaht = (n) => new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB' }).format(n);

export const storage = {
  get(key, def=null){ try { return JSON.parse(localStorage.getItem(key)) ?? def; } catch { return def; } },
  set(key, val){ localStorage.setItem(key, JSON.stringify(val)); },
  del(key){ localStorage.removeItem(key); }
};

export const html = (strings, ...values) => {
  // simple html template tag
  const str = strings.reduce((acc, s, i) => acc + s + (values[i] ?? ""), "");
  const tpl = document.createElement("template");
  tpl.innerHTML = str.trim();
  return tpl.content.firstElementChild;
};

export function el(tag, attrs={}, ...children){
  const e = document.createElement(tag);
  Object.entries(attrs).forEach(([k,v]) => {
    if (k === "class") e.className = v;
    else if (k.startsWith("on") && typeof v === "function") e.addEventListener(k.substring(2), v);
    else e.setAttribute(k, v);
  });
  children.flat().forEach(ch => {
    if (typeof ch === "string") e.appendChild(document.createTextNode(ch));
    else if (ch) e.appendChild(ch);
  });
  return e;
}
