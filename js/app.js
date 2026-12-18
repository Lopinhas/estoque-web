// Interface do controle de estoque.
// Consome a API do projeto api-estoque-flask (http://127.0.0.1:5000).
// Se a API estiver desligada, entra em modo demonstração com localStorage,
// para a página continuar funcionando como portfólio.
"use strict";

const API = "http://127.0.0.1:5000";
const CHAVE_DEMO = "estoque-web-demo";

let modoDemo = false;
let produtos = [];

const $ = (id) => document.getElementById(id);
const moeda = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

// ---------- camada de dados (API ou demonstração) ----------
async function api(caminho, opcoes = {}) {
  const resp = await fetch(API + caminho, {
    headers: { "Content-Type": "application/json" },
    ...opcoes,
  });
  const dados = await resp.json().catch(() => ({}));
  if (!resp.ok) throw new Error(dados.erro || "Erro na API");
  return dados;
}

function demoLer() {
  const salvo = localStorage.getItem(CHAVE_DEMO);
  if (salvo) return JSON.parse(salvo);
  const inicial = [
    { id: 1, nome: "Parafuso sextavado", sku: "PAR-001", quantidade: 100, estoque_minimo: 20, preco: 0.85 },
    { id: 2, nome: "Porca M8", sku: "POR-002", quantidade: 8, estoque_minimo: 30, preco: 0.40 },
    { id: 3, nome: "Arruela lisa", sku: "ARR-003", quantidade: 500, estoque_minimo: 50, preco: 0.15 },
  ];
  localStorage.setItem(CHAVE_DEMO, JSON.stringify(inicial));
  return inicial;
}
function demoSalvar() {
  localStorage.setItem(CHAVE_DEMO, JSON.stringify(produtos));
}

async function carregar() {
  try {
    produtos = await api("/produtos");
    modoDemo = false;
    $("status-api").textContent = "Conectado à API api-estoque-flask";
  } catch {
    modoDemo = true;
    produtos = demoLer();
    $("status-api").textContent =
      "Modo demonstração (API desligada) — dados salvos neste navegador";
  }
  renderizar();
}

async function criarProduto(dados) {
  if (modoDemo) {
    if (produtos.some((p) => p.sku === dados.sku)) throw new Error("já existe produto com esse sku");
    produtos.push({ id: Date.now(), ...dados });
    demoSalvar();
  } else {
    await api("/produtos", { method: "POST", body: JSON.stringify(dados) });
    produtos = await api("/produtos");
  }
  renderizar();
}

async function movimentar(id, tipo) {
  const qtd = Number(prompt(`Quantidade de ${tipo === "entrada" ? "entrada" : "saída"}:`));
  if (!qtd || qtd <= 0) return;
  try {
    if (modoDemo) {
      const p = produtos.find((x) => x.id === id);
      const nova = tipo === "entrada" ? p.quantidade + qtd : p.quantidade - qtd;
      if (nova < 0) throw new Error("estoque insuficiente para essa saída");
      p.quantidade = nova;
      demoSalvar();
    } else {
      await api(`/produtos/${id}/movimentacoes`, {
        method: "POST",
        body: JSON.stringify({ tipo, quantidade: qtd }),
      });
      produtos = await api("/produtos");
    }
    renderizar();
  } catch (e) {
    alert(e.message);
  }
}

async function excluir(id) {
  if (!confirm("Excluir este produto?")) return;
  if (modoDemo) {
    produtos = produtos.filter((p) => p.id !== id);
    demoSalvar();
  } else {
    await api(`/produtos/${id}`, { method: "DELETE" });
    produtos = await api("/produtos");
  }
  renderizar();
}

// ---------- tela ----------
function renderizar() {
  const termo = $("busca").value.trim().toLowerCase();
  const visiveis = produtos.filter(
    (p) => !termo || p.nome.toLowerCase().includes(termo) || p.sku.toLowerCase().includes(termo)
  );

  $("total-produtos").textContent = produtos.length;
  $("total-itens").textContent = produtos.reduce((s, p) => s + p.quantidade, 0);
  $("total-alertas").textContent =
    produtos.filter((p) => p.quantidade <= p.estoque_minimo).length;
  $("valor-estoque").textContent =
    moeda(produtos.reduce((s, p) => s + p.quantidade * p.preco, 0));

  const corpo = $("lista-produtos");
  corpo.innerHTML = "";
  if (!visiveis.length) {
    corpo.innerHTML = '<tr><td colspan="7">Nenhum produto encontrado.</td></tr>';
    return;
  }
  for (const p of visiveis) {
    const baixo = p.quantidade <= p.estoque_minimo;
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td></td><td></td><td>${p.quantidade}</td><td>${p.estoque_minimo}</td>
      <td>${moeda(p.preco)}</td>
      <td><span class="selo ${baixo ? "baixo" : "ok"}">${baixo ? "Repor" : "OK"}</span></td>
      <td><div class="acoes-tabela">
        <button class="pequeno" data-acao="entrada">+ Entrada</button>
        <button class="pequeno secundario" data-acao="saida">− Saída</button>
        <button class="pequeno secundario" data-acao="excluir">Excluir</button>
      </div></td>`;
    tr.children[0].textContent = p.nome;
    tr.children[1].textContent = p.sku;
    tr.querySelector('[data-acao="entrada"]').onclick = () => movimentar(p.id, "entrada");
    tr.querySelector('[data-acao="saida"]').onclick = () => movimentar(p.id, "saida");
    tr.querySelector('[data-acao="excluir"]').onclick = () => excluir(p.id);
    corpo.appendChild(tr);
  }
}

$("busca").addEventListener("input", renderizar);
$("btn-novo").addEventListener("click", () => { $("form-produto").hidden = false; });
$("btn-cancelar").addEventListener("click", () => { $("form-produto").hidden = true; });
$("form-produto").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const f = new FormData(ev.target);
  $("form-erro").textContent = "";
  try {
    await criarProduto({
      nome: f.get("nome").trim(),
      sku: f.get("sku").trim(),
      quantidade: Number(f.get("quantidade")),
      estoque_minimo: Number(f.get("estoque_minimo")),
      preco: Number(f.get("preco")),
    });
    ev.target.reset();
    ev.target.hidden = true;
  } catch (e) {
    $("form-erro").textContent = e.message;
  }
});

carregar();
