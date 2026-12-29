const BASE = "/api/page-contents";
async function call(url, options = {}) {
  const res = await fetch(url, { ...options, headers: { "Content-Type": "application/json", ...options.headers } });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.message || `Request failed: ${res.status}`);
  return data;
}
export const api = {
  list: () => call(BASE),
  create: data => call(BASE, { method: "POST", body: JSON.stringify(data) }),
  update: (id, data) => call(`${BASE}/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  remove: id => call(`${BASE}/${id}`, { method: "DELETE" })
};
