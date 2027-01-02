// Caminho do pedido: Supabase quando config.js está preenchido; senão, a memória deste navegador (teste).
const TESTE = !(window.CONFIG?.url && window.CONFIG?.chave);
const guarda = { ler: () => JSON.parse(localStorage.getItem("emaus-pedidos") || "[]"), gravar: (p) => localStorage.setItem("emaus-pedidos", JSON.stringify(p)) };
const local = {
  criar_pedido({ p_id, p_mesa, p_tipo, p_itens, p_obs }) { const p = guarda.ler(); if (p.some((x) => x.id === p_id)) return; p.push({ id: p_id, numero: (p.at(-1)?.numero || 0) + 1, mesa: p_mesa, tipo: p_tipo, itens: p_itens, obs: p_obs, status: 0, criado: Date.now() }); guarda.gravar(p); },
  ver_pedido({ p_id }) { return guarda.ler().filter((x) => x.id === p_id).map(({ numero, status, itens }) => ({ numero, status: itens.some((l) => l?.cancelado) ? 4 : status })); },
  listar_pedidos() { return guarda.ler().filter((x) => x.status < 3).map((x) => ({ ...x, segundos: Math.floor((Date.now() - x.criado) / 1000) })); },
  mudar_status({ p_id, p_status }) { guarda.gravar(guarda.ler().map((x) => (x.id === p_id ? { ...x, status: p_status } : x))); },
  cancelar_pedido({ p_id }) { guarda.gravar(guarda.ler().map((x) => (x.id === p_id && x.tipo === "pedido" && x.status === 0 ? { ...x, tipo: "chamado", itens: [...x.itens, { cancelado: true }] } : x))); return guarda.ler().some((x) => x.id === p_id && x.tipo === "chamado"); },
  cancelar_na_cozinha({ p_id }) { guarda.gravar(guarda.ler().map((x) => (x.id === p_id && x.tipo === "pedido" && x.status < 3 ? { ...x, status: 3, itens: [...x.itens, { cancelado: true }] } : x))); },
  listar_contas() { return guarda.ler().filter((x) => x.tipo === "pedido" && !x.pago && !x.itens.some((l) => l?.cancelado)).sort((a, b) => a.mesa - b.mesa || a.criado - b.criado); },
  pagar_pedidos({ p_ids }) { guarda.gravar(guarda.ler().map((x) => (p_ids.includes(x.id) ? { ...x, pago: true } : x))); },
  listar_finalizados() { return guarda.ler().filter((x) => x.tipo === "pedido" && (x.status === 3 || x.pago) && !x.itens.some((l) => l?.cancelado)).reverse(); },
  zerar() { guarda.gravar([]); },
};
// O navegador guarda a página por até 10 minutos. Se há versão nova no ar, recarrega (uma vez por versão).
// Ao publicar mudança: trocar VERSAO e os ?v= em index.html e cozinha.html.
async function conferirVersao() {
  try {
    const nova = (await (await fetch(location.href.split("#")[0], { cache: "reload" })).text()).match(/VERSAO = "([\w-]+)"/)?.[1];
    if (nova && nova !== VERSAO && sessionStorage.getItem("emaus-versao") !== nova) { sessionStorage.setItem("emaus-versao", nova); location.reload(); }
  } catch {}
}
async function chamar(fn, dados = {}) {
  if (TESTE) return local[fn](dados);
  const r = await fetch(`${window.CONFIG.url}/rest/v1/rpc/${fn}`, { method: "POST", headers: { apikey: window.CONFIG.chave, "Content-Type": "application/json" }, body: JSON.stringify(dados), signal: AbortSignal.timeout(10000) });
  if (!r.ok) { const e = await r.json().catch(() => ({})); throw new Error(e.message || "erro " + r.status); }
  const t = await r.text(); return t ? JSON.parse(t) : null;
}
