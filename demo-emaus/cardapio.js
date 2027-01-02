// Item novo aqui precisa entrar também na lista de códigos do banco (supabase-6-validacao.sql).
// Preços do cardápio impresso da padaria (foto de 30/12/2026).
const COMUNS = ["Acerola", "Abacaxi", "Goiaba", "Manga", "Mangaba", "Caju", "Cajá"];
const ESPECIAIS = ["Graviola", "Morango", "Maracujá", "Uva", "Laranja"];
const RECHEIO = [["Frango", 3], ["Ovo", 1.5], ["Queijo", 3], ["Carne", 3]];
// A CONFIRMAR com a padaria: quais recheios valem para a crepioca.
const CREPIOCA = ["Frango", "Ovo", "Queijo", "Carne"];
const SECOES = [
  { nome: "Tapiocas", fotos: true, itens: [
    { id: "t1", nome: "Tradicional manteiga", preco: 3.5 },
    { id: "t2", nome: "Com ovo", preco: 4.5 },
    { id: "t3", nome: "Mista", preco: 10, extras: RECHEIO },
    { id: "t4", nome: "Sertaneja", preco: 11, video: "assets/sertaneja", // imagem feita por IA a partir da foto do cardápio: só para demonstração
      extras: RECHEIO },
    { id: "t5", nome: "Frango com queijo", preco: 10, extras: RECHEIO },
    { id: "t6", nome: "Frango com catupiry", preco: 10, extras: RECHEIO },
    { id: "t7", nome: "Pizza", preco: 10, extras: RECHEIO },
    { id: "t8", nome: "Egg", preco: 10, extras: RECHEIO },
    { id: "t9", nome: "Crepioca", nota: "Dois recheios", preco: 12, escolhas: CREPIOCA, qtos: 2, extras: RECHEIO }] },
  { nome: "Lanches", itens: [
    { id: "l1", nome: "Misto quente", preco: 6 }, { id: "l2", nome: "Torrada", preco: 5 },
    { id: "l3", nome: "Pão com ovo", preco: 3 }, { id: "l4", nome: "Pão assado", preco: 1.5 },
    { id: "l5", nome: "Pão com salsicha", preco: 4 }, { id: "l6", nome: "Pão com carne moída", preco: 5 },
    { id: "l7", nome: "Misto com ovo", preco: 7 }, { id: "l8", nome: "Ovo frito", preco: 1.5 },
    { id: "l9", nome: "Queijo coalho", nota: "Fatia de 50 g", preco: 4 },
    { id: "l10", nome: "Pão sertanejo", nota: "Pão francês, nata, queijo coalho e carne de sol", preco: 8 }] },
  { nome: "Bebidas", itens: [
    { id: "b1", nome: "Café 50 ml", preco: 0.5 }, { id: "b2", nome: "Café 180 ml", preco: 2 },
    { id: "b3", nome: "Café com leite", preco: 2.5 }, { id: "b4", nome: "Achocolatado gelado", nota: "300 ml", preco: 6 },
    { id: "b5", nome: "Suco", nota: COMUNS.join(", "), preco: 6, escolhas: COMUNS, qtos: 1, extras: [["Leite", 1]] },
    { id: "b6", nome: "Suco especial", nota: ESPECIAIS.join(", "), preco: 7, escolhas: ESPECIAIS, qtos: 1, extras: [["Leite", 1]] },
    { id: "b7", nome: "Jarra de suco", nota: COMUNS.join(", "), preco: 16, escolhas: COMUNS, qtos: 1, extras: [["Leite", 3]] },
    { id: "b8", nome: "Jarra de suco especial", nota: ESPECIAIS.join(", "), preco: 18, escolhas: ESPECIAIS, qtos: 1, extras: [["Leite", 3]] }] },
];
const ITENS = {};
for (const s of SECOES) for (const i of s.itens) ITENS[i.id] = { ...i, titulo: s.nome === "Tapiocas" && i.id !== "t9" ? "Tapioca " + i.nome.toLowerCase() : i.nome };
const reais = (v) => "R$ " + v.toFixed(2).replace(".", ",");
// Linha do pedido: { i: id, q: quantidade, e: [índices das escolhas], x: [índices dos acréscimos] }
function lerLinha(l) {
  const it = l && ITENS[l.i]; if (!it) return null;
  const e = [].concat(l.e || []).map((n) => it.escolhas?.[n]).filter(Boolean), x = [].concat(l.x || []).map((n) => it.extras?.[n]).filter(Boolean);
  const q = Math.min(20, Math.max(1, parseInt(l.q) || 1));
  return { titulo: it.titulo, q, escolhas: e, extras: x.map((a) => a[0]), total: q * (it.preco + x.reduce((s, a) => s + a[1], 0)) };
}
const somar = (ls) => ls.reduce((s, l) => s + (lerLinha(l)?.total || 0), 0);
// Monta elementos sem innerHTML: o que o cliente digita nunca vira código na tela da cozinha.
function el(tag, props = {}, ...filhos) { const n = Object.assign(document.createElement(tag), props); n.append(...filhos.filter((f) => f != null && f !== "")); return n; }
// Lista recolhida de pedidos finalizados (cozinha: entregues; caixa: pagos).
function finalizados(caixa, titulo, ps, comValor) {
  const total = ps.reduce((s, p) => s + somar(p.itens), 0);
  caixa.hidden = false;
  caixa.querySelector("summary").textContent = `${titulo} (${ps.length})` + (comValor ? `: ${reais(total)}` : "");
  caixa.querySelector("ul").replaceChildren(...(ps.length ? ps.map((p) => {
    const nome = String(p.itens.find((l) => l?.nome)?.nome || "").slice(0, 20), hora = new Date(p.criado).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
    return el("li", {}, el("b", {}, `Mesa ${p.mesa}${nome ? ", " + nome : ""}` + (comValor ? `: ${reais(somar(p.itens))}` : "")),
      el("small", { textContent: `Pedido ${p.numero}, feito às ${hora}. ` + p.itens.map(lerLinha).filter(Boolean).map((l) => `${l.q}x ${l.titulo}`).join(", ") }));
  }) : [el("li", { textContent: "Nenhum ainda." })]));
}
