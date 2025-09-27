const DEFAULT_API = 'http://localhost:5000';
let API_URL = localStorage.getItem('API_URL') || DEFAULT_API;


const $linkDocs = document.getElementById('link-docs');
const $btnConfig = document.getElementById('btn-config');
const $btnReload = document.getElementById('btn-reload');
const $btnAnalise = document.getElementById('btn-analise');

const $gridAtivos = document.getElementById('grid-ativos');
const $listaDividendos = document.getElementById('lista-dividendos');
const $listaAnalise = document.getElementById('lista-analise');
const $resultadoAtivo = document.getElementById('resultado-ativo');

const $formAtivo = document.getElementById('form-ativo');
const $formAtivoBusca = document.getElementById('form-ativo-busca');
const $formDiv = document.getElementById('form-div');
const $formDivLista = document.getElementById('form-div-lista');

const $taxaRf = document.getElementById('taxa_rf');
const $msgAtivo = document.getElementById('msg-ativo');
const $msgDiv = document.getElementById('msg-div');
const $toast = document.getElementById('toast');


function updateDocsLink() { $linkDocs.href = API_URL + '/apidocs'; }
function showToast(msg) {
  if (!$toast) return;
  $toast.textContent = msg;
  $toast.classList.remove('hidden');
  requestAnimationFrame(() => $toast.classList.add('show'));
  setTimeout(() => {
    $toast.classList.remove('show');
    setTimeout(() => $toast.classList.add('hidden'), 200);
  }, 2000);
}
async function fetchJSON(url, options = {}) {
  const res = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...options });
  if (!res.ok) throw new Error(await res.text() || res.statusText);
  return res.status === 204 ? null : res.json();
}
function formatBRL(n) { return (typeof n === 'number' && !isNaN(n)) ? n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'}) : '-'; }


function tileAtivo(a) {
  const div = document.createElement('div');
  div.className = 'tile';
  div.innerHTML = `
    <h3>${a.ticker}</h3>
    <p><span class="badge">ID</span> ${a.id}</p>
    <p>Preço base: <b>${formatBRL(a.preco_base)}</b></p>
    <div class="actions">
      <button data-edit="${a.id}">Editar</button>
      <button data-del="${a.id}">Excluir</button>
    </div>
  `;
  div.querySelector('[data-del]').onclick = async () => {
    if (!confirm('Excluir este ativo e seus dividendos?')) return;
    try { await fetchJSON(`${API_URL}/ativos/${a.id}`, { method: 'DELETE' }); showToast('Ativo removido'); carregarCarteira(); }
    catch (e) { alert(e.message); }
  };
  div.querySelector('[data-edit]').onclick = async () => {
    const ticker = prompt('Novo ticker:', a.ticker);
    if (ticker === null) return;
    const preco = prompt('Novo preço base:', a.preco_base);
    if (preco === null) return;
    try {
      await fetchJSON(`${API_URL}/ativos/${a.id}`, { method: 'PUT', body: JSON.stringify({ ticker, preco_base: Number(preco) }) });
      showToast('Ativo atualizado'); carregarCarteira();
    } catch (e) { alert(e.message); }
  };
  return div;
}
function rowDividendo(d) {
  const el = document.createElement('div');
  el.className = 'tile';
  el.innerHTML = `
    <p><span class="badge">Div #${d.id}</span> Ativo ${d.ativo_id} — ${d.data} — ${formatBRL(Number(d.valor))}</p>
    <div class="actions"><button data-rm="${d.id}">Remover</button></div>
  `;
  el.querySelector('[data-rm]').onclick = async () => {
    if (!confirm('Remover dividendo?')) return;
    try { await fetchJSON(`${API_URL}/dividendos/${d.id}`, { method: 'DELETE' }); showToast('Dividendo removido'); listarDividendos(); }
    catch (e) { alert(e.message); }
  };
  return el;
}
function tileAnalise(item) {
  const el = document.createElement('div');
  el.className = 'tile';
  el.innerHTML = `
    <h3>${item.ticker}</h3>
    <p>DY 12m: <b>${item.dy_12m}%</b></p>
    <p>Taxa RF (a.a): ${item.taxa_rf_anual}%</p>
    <p>Recomendação: <b>${item.recomendacao}</b></p>
  `;
  return el;
}
function showAtivoDetalhe(a) {
  const c = document.createElement('div');
  c.className = 'tile';
  c.innerHTML = `
    <h3>${a.ticker}</h3>
    <p><span class="badge">ID</span> ${a.id}</p>
    <p>Preço base: ${formatBRL(a.preco_base)}</p>
  `;
  return c;
}


async function carregarCarteira() {
  try {
    const dados = await fetchJSON(API_URL + '/carteira');
    $gridAtivos.innerHTML = '';
    dados.forEach(a => $gridAtivos.appendChild(tileAtivo(a)));
  } catch (e) {
    const p = document.createElement('p'); p.className = 'muted';
    p.textContent = `Erro ao carregar carteira: ${e.message || e}`;
    $gridAtivos.innerHTML = ''; $gridAtivos.appendChild(p);
  }
}
async function listarDividendos() {
  try {
    const filtro = document.getElementById('filtro_ativo_id').value;
    const url = filtro ? `${API_URL}/dividendos?ativo_id=${filtro}` : `${API_URL}/dividendos`;
    const dados = await fetchJSON(url);
    $listaDividendos.innerHTML = '';
    dados.forEach(d => $listaDividendos.appendChild(rowDividendo(d)));
  } catch (e) {
    const p = document.createElement('p'); p.className = 'muted';
    p.textContent = `Erro ao listar dividendos: ${e.message || e}`;
    $listaDividendos.innerHTML = ''; $listaDividendos.appendChild(p);
  }
}
async function recalcularAnalise() {
  try {
    const taxa = Number($taxaRf.value || 10);
    const dados = await fetchJSON(`${API_URL}/analise?taxa_rf_anual=${taxa}`);
    $listaAnalise.innerHTML = '';
    dados.forEach(item => $listaAnalise.appendChild(tileAnalise(item)));
  } catch (e) {
    const p = document.createElement('p'); p.className = 'muted';
    p.textContent = `Erro ao calcular análise: ${e.message || e}`;
    $listaAnalise.innerHTML = ''; $listaAnalise.appendChild(p);
  }
}


$formAtivo.onsubmit = async (ev) => {
  ev.preventDefault();
  const ticker = document.getElementById('ticker').value.trim();
  const preco_base = Number(document.getElementById('preco_base').value);
  if (!ticker || isNaN(preco_base)) return;
  try {
    await fetchJSON(API_URL + '/ativos', { method: 'POST', body: JSON.stringify({ ticker, preco_base }) });
    $msgAtivo.textContent = 'Ativo cadastrado!';
    showToast('Ativo cadastrado'); ev.target.reset(); carregarCarteira();
  } catch (e) { $msgAtivo.textContent = e.message; }
};
$formAtivoBusca.onsubmit = async (ev) => {
  ev.preventDefault();
  $resultadoAtivo.innerHTML = '';
  const id = Number(document.getElementById('ativo_id_busca').value);
  if (!id) return;
  try { const a = await fetchJSON(`${API_URL}/ativos/${id}`); $resultadoAtivo.appendChild(showAtivoDetalhe(a)); }
  catch (e) { const p=document.createElement('p'); p.className='muted'; p.textContent=e.message||e; $resultadoAtivo.appendChild(p); }
};
$formDiv.onsubmit = async (ev) => {
  ev.preventDefault();
  const ativo_id = Number(document.getElementById('div_ativo_id').value);
  const data = document.getElementById('div_data').value;
  const valor = Number(document.getElementById('div_valor').value);
  try {
    await fetchJSON(API_URL + '/dividendos', { method: 'POST', body: JSON.stringify({ ativo_id, data, valor }) });
    $msgDiv.textContent = 'Dividendo lançado!';
    showToast('Dividendo lançado'); ev.target.reset(); listarDividendos(); recalcularAnalise();
  } catch (e) { $msgDiv.textContent = e.message; }
};
$formDivLista.onsubmit = async (ev) => { ev.preventDefault(); listarDividendos(); };

$btnReload.onclick = carregarCarteira;
$btnAnalise.onclick = recalcularAnalise;
$btnConfig.onclick = () => {
  const novo = prompt('URL da API', API_URL);
  if (!novo) return;
  API_URL = novo.replace(/\/$/, '');
  localStorage.setItem('API_URL', API_URL);
  updateDocsLink(); showToast('API atualizada');
};


updateDocsLink();
carregarCarteira();
listarDividendos();
recalcularAnalise();
